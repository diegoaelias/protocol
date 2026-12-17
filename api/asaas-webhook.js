/**
 * VANCE PROTOCOL — POST /api/asaas-webhook
 * Recebe confirmação de pagamento do Asaas (PAYMENT_RECEIVED / PAYMENT_CONFIRMED)
 * e credita as dicas ou o Passe Ilimitado em players/{uid} de forma idempotente.
 */
const { getFirebaseAdmin } = require('./_firebaseAdmin');

const PAID_EVENTS = new Set(['PAYMENT_RECEIVED', 'PAYMENT_CONFIRMED']);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const expectedToken = process.env.ASAAS_WEBHOOK_TOKEN;
    if (expectedToken) {
      const receivedToken = req.headers['asaas-access-token'] || '';
      if (receivedToken !== expectedToken) {
        return res.status(401).json({ error: 'Token de webhook Asaas inválido.' });
      }
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const event = body.event;
    const payment = body.payment;

    if (!PAID_EVENTS.has(event) || !payment) {
      return res.status(200).json({ ok: true, ignored: true, event: event || 'unknown' });
    }

    const orderId = payment.paymentLink || payment.externalReference;
    if (!orderId) {
      return res.status(200).json({ ok: true, ignored: true, reason: 'sem paymentLink/externalReference' });
    }

    const { db, FieldValue } = getFirebaseAdmin();
    const orderRef = db.collection('asaas_orders').doc(String(orderId));

    const txResult = await db.runTransaction(async (tx) => {
      const orderSnap = await tx.get(orderRef);
      if (!orderSnap.exists) {
        return { found: false };
      }

      const order = orderSnap.data();
      if (order.status === 'paid') {
        return { found: true, alreadyProcessed: true };
      }

      const playerRef = db.collection('players').doc(order.uid);
      const playerSnap = await tx.get(playerRef);
      const currentCredits =
        playerSnap.exists && typeof playerSnap.data().hintCredits === 'number'
          ? playerSnap.data().hintCredits
          : 5;

      const playerUpdate = {
        lastPurchaseAt: Date.now(),
        lastPurchasePack: order.packId,
      };

      if (order.unlimited) {
        playerUpdate.unlimitedHints = true;
      } else {
        playerUpdate.hintCredits = playerSnap.exists
          ? FieldValue.increment(Number(order.credits) || 0)
          : currentCredits + (Number(order.credits) || 0);
      }

      tx.set(playerRef, playerUpdate, { merge: true });
      tx.update(orderRef, {
        status: 'paid',
        paymentId: payment.id || null,
        billingType: payment.billingType || null,
        paidAt: Date.now(),
      });

      return { found: true, alreadyProcessed: false, uid: order.uid, packId: order.packId };
    });

    return res.status(200).json({ ok: true, ...txResult });
  } catch (err) {
    console.error('[asaas-webhook] erro:', err);
    return res.status(500).json({ error: err.message || 'Erro ao processar webhook Asaas.' });
  }
};
