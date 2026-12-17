/**
 * VANCE PROTOCOL — POST /api/create-checkout
 * Cria um Link de Pagamento hospedado no Asaas (Pix + Cartão) vinculado ao uid do operador.
 */
const { getFirebaseAdmin } = require('./_firebaseAdmin');
const { HINT_PACKS } = require('./_packs');

function getAsaasBaseUrl() {
  return process.env.ASAAS_ENV === 'sandbox'
    ? 'https://api-sandbox.asaas.com'
    : 'https://api.asaas.com';
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const asaasKey = process.env.ASAAS_API_KEY;
    if (!asaasKey) {
      return res.status(500).json({
        error: 'Gateway Asaas não configurado no servidor (ASAAS_API_KEY ausente).',
      });
    }

    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Operador não autenticado.' });
    }

    const { auth, db } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(token);
    const uid = decoded.uid;
    const email = decoded.email || '';

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const pack = HINT_PACKS[body.packId];
    if (!pack) {
      return res.status(400).json({ error: 'Pacote de dicas inválido.' });
    }

    // URL de retorno após pagamento
    const proto = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host || '';
    const origin = process.env.APP_URL || (host ? `${proto}://${host}` : '');

    const payload = {
      name: pack.title,
      description: pack.description,
      billingType: 'UNDEFINED', // Permite Pix, Cartão de Crédito ou Boleto no checkout Asaas
      chargeType: 'DETACHED',
      value: pack.price,
      dueDateLimitDays: 2,
      maxInstallmentCount: 1,
      notificationEnabled: false,
    };

    if (origin) {
      payload.callback = {
        successUrl: `${origin}/?pagamento=sucesso`,
        autoRedirect: true,
      };
    }

    const asaasResp = await fetch(`${getAsaasBaseUrl()}/v3/paymentLinks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        access_token: asaasKey,
        'User-Agent': 'VanceProtocol/1.0',
      },
      body: JSON.stringify(payload),
    });

    const asaasData = await asaasResp.json().catch(() => ({}));
    if (!asaasResp.ok || !asaasData.id || !asaasData.url) {
      const msg =
        asaasData?.errors?.[0]?.description ||
        asaasData?.message ||
        'Não foi possível gerar o link de pagamento no Asaas.';
      return res.status(502).json({ error: msg });
    }

    // Registra o pedido no Firestore para crédito automático no webhook
    await db.collection('asaas_orders').doc(asaasData.id).set({
      orderId: asaasData.id,
      uid,
      email,
      packId: pack.id,
      title: pack.title,
      credits: pack.credits,
      unlimited: pack.unlimited,
      value: pack.price,
      checkoutUrl: asaasData.url,
      status: 'pending',
      createdAt: Date.now(),
    });

    return res.status(200).json({
      ok: true,
      orderId: asaasData.id,
      checkoutUrl: asaasData.url,
      pack: {
        id: pack.id,
        title: pack.title,
        price: pack.price,
        credits: pack.credits,
        unlimited: pack.unlimited,
      },
    });
  } catch (err) {
    console.error('[create-checkout] erro:', err);
    return res.status(500).json({ error: err.message || 'Erro interno ao criar checkout.' });
  }
};
