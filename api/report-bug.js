/**
 * VANCE PROTOCOL — POST /api/report-bug
 * Recebe relatos de bugs de operadores autenticados e grava na coleção privada `bug_reports`.
 */
const { getFirebaseAdmin } = require('./_firebaseAdmin');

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

    const { auth, db } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(token);

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const description = String(body.description || '').trim();
    const category = String(body.category || 'Bug na fase').trim().slice(0, 60);
    const currentLevel = Number(body.currentLevel) || 1;
    const timerMode = String(body.timerMode || 'oxygen').slice(0, 20);
    const pageUrl = String(body.url || '').slice(0, 240);
    const userAgent = String(req.headers['user-agent'] || '').slice(0, 240);

    if (description.length < 5) {
      return res.status(400).json({ error: 'Descreva o problema com pelo menos 5 caracteres.' });
    }
    if (description.length > 2000) {
      return res.status(400).json({ error: 'A descrição pode ter no máximo 2000 caracteres.' });
    }

    const docRef = await db.collection('bug_reports').add({
      uid: decoded.uid,
      email: decoded.email || '',
      displayName: decoded.name || decoded.email || 'Operador',
      currentLevel,
      timerMode,
      category,
      description,
      pageUrl,
      userAgent,
      status: 'open',
      createdAt: Date.now(),
    });

    return res.status(200).json({ ok: true, id: docRef.id });
  } catch (err) {
    console.error('[report-bug] erro:', err);
    return res.status(500).json({ error: err.message || 'Erro ao registrar relato de bug.' });
  }
};
