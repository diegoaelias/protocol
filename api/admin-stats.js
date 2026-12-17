/**
 * VANCE PROTOCOL — GET & PATCH /api/admin-stats
 * Painel Administrativo: total de players, players online (últimos 2 min),
 * pedidos Asaas pagos e central de Bug Reports.
 *
 * Restrição de acesso: configure a env var ADMIN_EMAILS na Vercel
 * (ex: "seuemail@gmail.com,outro@gmail.com").
 */
const { getFirebaseAdmin } = require('./_firebaseAdmin');

const ONLINE_WINDOW_MS = 10 * 60 * 1000; // 10 minutos (otimizado sem polling de 15s)

const PROMO_REWARDS = {
  pack_5: { credits: 5, unlimited: false, label: '+5 Dicas' },
  pack_15: { credits: 15, unlimited: false, label: '+15 Dicas' },
  unlimited: { credits: 0, unlimited: true, label: 'Full Acesso (Ilimitado)' },
};

function normalizePromoCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\-_]/g, '');
}

function isAuthorizedAdmin(email) {
  const raw = (process.env.ADMIN_EMAILS || '').trim();
  if (!raw) return false;
  const allowed = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(String(email || '').trim().toLowerCase());
}

module.exports = async function handler(req, res) {
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return res.status(401).json({ error: 'Autenticação obrigatória.' });
    }

    const { auth, db } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(token);
    const email = decoded.email || '';

    if (!isAuthorizedAdmin(email)) {
      return res.status(403).json({
        error: `Acesso negado para ${email || 'esta conta'}. Configure ADMIN_EMAILS na Vercel com seu e-mail Google.`,
      });
    }

    // POST: criar novo código promocional / presente
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const code = normalizePromoCode(body.code);
      const rewardType = body.rewardType;
      const reward = PROMO_REWARDS[rewardType];
      const maxUses = Math.max(1, Math.min(10000, Number(body.maxUses) || 1));
      const note = String(body.note || '').trim().slice(0, 120);

      if (code.length < 3 || code.length > 32) {
        return res.status(400).json({ error: 'Código deve ter entre 3 e 32 caracteres (A-Z, 0-9, - ou _).' });
      }
      if (!reward) {
        return res.status(400).json({ error: 'Tipo de recompensa inválido.' });
      }

      const ref = db.collection('promo_codes').doc(code);
      const existing = await ref.get();
      if (existing.exists) {
        return res.status(409).json({ error: `O código "${code}" já existe.` });
      }

      const docData = {
        code,
        rewardType,
        rewardLabel: reward.label,
        credits: reward.credits,
        unlimited: reward.unlimited,
        maxUses,
        usedCount: 0,
        redeemedBy: [],
        active: true,
        note,
        createdAt: Date.now(),
        createdBy: email,
      };
      await ref.set(docData);
      return res.status(200).json({ ok: true, promo: docData });
    }

    // DELETE: excluir código promocional
    if (req.method === 'DELETE') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const code = normalizePromoCode(body.code);
      if (!code) return res.status(400).json({ error: 'Código obrigatório.' });
      await db.collection('promo_codes').doc(code).delete();
      return res.status(200).json({ ok: true, code });
    }

    // PATCH: atualizar status de bug report OU ativar/desativar código promocional
    if (req.method === 'PATCH') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      if (body.action === 'toggle_promo') {
        const code = normalizePromoCode(body.code);
        if (!code) return res.status(400).json({ error: 'Código obrigatório.' });
        await db.collection('promo_codes').doc(code).update({
          active: Boolean(body.active),
          updatedAt: Date.now(),
        });
        return res.status(200).json({ ok: true, code, active: Boolean(body.active) });
      }

      const bugId = String(body.bugId || '').trim();
      const status = body.status === 'resolved' ? 'resolved' : 'open';
      if (!bugId) {
        return res.status(400).json({ error: 'bugId obrigatório.' });
      }
      await db.collection('bug_reports').doc(bugId).update({
        status,
        updatedAt: Date.now(),
        resolvedBy: status === 'resolved' ? email : null,
      });
      return res.status(200).json({ ok: true, bugId, status });
    }

    // GET: coletar métricas em tempo real
    const now = Date.now();
    const [playersSnap, bugsSnap, ordersSnap, promosSnap] = await Promise.all([
      db.collection('players').get(),
      db.collection('bug_reports').orderBy('createdAt', 'desc').limit(100).get(),
      db.collection('asaas_orders').where('status', '==', 'paid').get(),
      db.collection('promo_codes').orderBy('createdAt', 'desc').limit(100).get(),
    ]);

    const players = [];
    let onlineCount = 0;
    let completedCount = 0;

    playersSnap.forEach((doc) => {
      const d = doc.data();
      const lastVisitAt = Number(d.lastVisitAt) || 0;
      const isOnline = now - lastVisitAt <= ONLINE_WINDOW_MS;
      if (isOnline) onlineCount++;
      if (d.act5Completed || Number(d.currentLevel) > 50) completedCount++;

      players.push({
        uid: doc.id,
        displayName: d.displayName || 'Operador',
        email: d.email || '',
        currentLevel: Number(d.currentLevel) || 1,
        attempts: Number(d.attempts) || 0,
        hintCredits: typeof d.hintCredits === 'number' ? d.hintCredits : 5,
        unlimitedHints: Boolean(d.unlimitedHints),
        act5Completed: Boolean(d.act5Completed),
        lastVisitAt,
        isOnline,
      });
    });

    // Ordena: online primeiro, depois atividade mais recente
    players.sort((a, b) => {
      if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
      return b.lastVisitAt - a.lastVisitAt;
    });

    const bugs = [];
    let openBugsCount = 0;
    bugsSnap.forEach((doc) => {
      const d = doc.data();
      if ((d.status || 'open') === 'open') openBugsCount++;
      bugs.push({
        id: doc.id,
        displayName: d.displayName || 'Operador',
        email: d.email || '',
        currentLevel: Number(d.currentLevel) || 1,
        category: d.category || 'Bug',
        description: d.description || '',
        status: d.status || 'open',
        createdAt: Number(d.createdAt) || 0,
        pageUrl: d.pageUrl || '',
      });
    });

    let paidOrdersCount = 0;
    let totalRevenue = 0;
    ordersSnap.forEach((doc) => {
      const d = doc.data();
      paidOrdersCount++;
      totalRevenue += Number(d.value) || 0;
    });

    const promoCodes = [];
    promosSnap.forEach((doc) => {
      const d = doc.data();
      promoCodes.push({
        code: d.code || doc.id,
        rewardType: d.rewardType || 'pack_5',
        rewardLabel: d.rewardLabel || (d.unlimited ? 'Full Acesso (Ilimitado)' : `+${d.credits || 0} Dicas`),
        credits: Number(d.credits) || 0,
        unlimited: Boolean(d.unlimited),
        maxUses: Number(d.maxUses) || 1,
        usedCount: Number(d.usedCount) || 0,
        active: d.active !== false,
        note: d.note || '',
        createdAt: Number(d.createdAt) || 0,
      });
    });

    return res.status(200).json({
      ok: true,
      serverTime: now,
      summary: {
        totalPlayers: players.length,
        onlinePlayers: onlineCount,
        completedPlayers: completedCount,
        openBugs: openBugsCount,
        totalBugs: bugs.length,
        paidOrders: paidOrdersCount,
        totalRevenue: Number(totalRevenue.toFixed(2)),
      },
      players: players.slice(0, 100),
      bugs,
      promoCodes,
    });
  } catch (err) {
    console.error('[admin-stats] erro:', err);
    return res.status(500).json({ error: err.message || 'Erro ao carregar dados administrativos.' });
  }
};
