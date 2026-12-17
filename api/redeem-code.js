/**
 * VANCE PROTOCOL — POST /api/redeem-code
 * Resgata um código promocional/presente (+5 dicas, +15 dicas ou Full Acesso)
 * de forma atômica e idempotente via Firestore Admin SDK.
 */
const { getFirebaseAdmin } = require('./_firebaseAdmin');

function normalizeCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\-_]/g, '');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Operador não autenticado.' });
    }

    const { auth, db, FieldValue } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(token);
    const uid = decoded.uid;

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const code = normalizeCode(body.code);

    if (code.length < 3 || code.length > 32) {
      return res.status(400).json({ error: 'Informe um código válido.' });
    }

    const codeRef = db.collection('promo_codes').doc(code);
    const playerRef = db.collection('players').doc(uid);

    const result = await db.runTransaction(async (tx) => {
      const codeSnap = await tx.get(codeRef);
      if (!codeSnap.exists) {
        return { error: 'Código inválido ou não encontrado.', status: 404 };
      }

      const promo = codeSnap.data();
      if (promo.active === false) {
        return { error: 'Este código está desativado.', status: 400 };
      }

      const maxUses = Math.max(1, Number(promo.maxUses) || 1);
      const usedCount = Number(promo.usedCount) || 0;
      const redeemedBy = Array.isArray(promo.redeemedBy) ? promo.redeemedBy : [];

      if (redeemedBy.includes(uid)) {
        return { error: 'Você já resgatou este código nesta conta.', status: 400 };
      }
      if (usedCount >= maxUses) {
        return { error: 'Este código já atingiu o limite máximo de resgates.', status: 400 };
      }

      const playerSnap = await tx.get(playerRef);
      const currentCredits =
        playerSnap.exists && typeof playerSnap.data().hintCredits === 'number'
          ? playerSnap.data().hintCredits
          : 5;

      const isUnlimited = Boolean(promo.unlimited) || promo.rewardType === 'unlimited';
      const creditsToAdd = isUnlimited ? 0 : Math.max(0, Number(promo.credits) || 0);

      const playerUpdate = {
        lastPromoRedeemed: code,
        lastPromoAt: Date.now(),
      };

      if (isUnlimited) {
        playerUpdate.unlimitedHints = true;
      } else {
        playerUpdate.hintCredits = playerSnap.exists
          ? FieldValue.increment(creditsToAdd)
          : currentCredits + creditsToAdd;
      }

      tx.set(playerRef, playerUpdate, { merge: true });
      tx.update(codeRef, {
        usedCount: usedCount + 1,
        redeemedBy: [...redeemedBy, uid],
        lastRedeemedAt: Date.now(),
      });

      return {
        ok: true,
        code,
        unlimited: isUnlimited,
        creditsAdded: creditsToAdd,
        rewardLabel: isUnlimited ? 'Full Acesso (Dicas Ilimitadas)' : `+${creditsToAdd} Dicas`,
      };
    });

    if (result.error) {
      return res.status(result.status || 400).json({ error: result.error });
    }

    return res.status(200).json(result);
  } catch (err) {
    console.error('[redeem-code] erro:', err);
    return res.status(500).json({ error: err.message || 'Erro ao resgatar código.' });
  }
};
