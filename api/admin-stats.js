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
  if (req.method !== 'GET' && req.method !== 'PATCH') {
    res.setHeader('Allow', 'GET, PATCH');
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

    // PATCH: atualizar status de um bug report ('open' | 'resolved')
    if (req.method === 'PATCH') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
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
    const [playersSnap, bugsSnap, ordersSnap] = await Promise.all([
      db.collection('players').get(),
      db.collection('bug_reports').orderBy('createdAt', 'desc').limit(100).get(),
      db.collection('asaas_orders').where('status', '==', 'paid').get(),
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
    });
  } catch (err) {
    console.error('[admin-stats] erro:', err);
    return res.status(500).json({ error: err.message || 'Erro ao carregar dados administrativos.' });
  }
};
