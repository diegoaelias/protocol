/**
 * VANCE PROTOCOL — POST /api/update-nickname
 * Valida e grava o codinome (nick) do operador em players/{uid} e,
 * se ele já estiver no Hall da Fama (leaderboard/{uid}), atualiza lá também.
 */
const { getFirebaseAdmin } = require('./_firebaseAdmin');

function sanitizeNickname(raw) {
  return String(raw || '')
    .replace(/[^a-zA-Z0-9À-ÿ_\- ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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

    const { auth, db } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(token);
    const uid = decoded.uid;

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const nickname = sanitizeNickname(body.nickname);

    if (nickname.length < 3 || nickname.length > 20) {
      return res.status(400).json({
        error: 'O codinome deve ter entre 3 e 20 caracteres (letras, números, _ ou -).',
      });
    }

    // Impede que o usuário coloque um e-mail como nick
    if (nickname.includes('@')) {
      return res.status(400).json({ error: 'Não use endereços de e-mail como codinome.' });
    }

    const now = Date.now();
    await db.collection('players').doc(uid).set(
      {
        nickname,
        lastVisitAt: now,
      },
      { merge: true }
    );

    // Se já existir entrada no leaderboard, atualiza o codinome lá também (e remove foto/nome real)
    const lbRef = db.collection('leaderboard').doc(uid);
    const lbSnap = await lbRef.get();
    if (lbSnap.exists) {
      await lbRef.update({
        nickname,
        displayName: nickname,
        photoURL: '',
      });
    }

    return res.status(200).json({ ok: true, nickname });
  } catch (err) {
    console.error('[update-nickname] erro:', err);
    return res.status(500).json({ error: err.message || 'Erro ao salvar codinome.' });
  }
};
