/**
 * VANCE PROTOCOL — GET /api/ranking
 * Retorna o Hall da Fama público exibindo EXCLUSIVAMENTE codinomes (nicknames),
 * sem jamais expor nomes reais, e-mails ou fotos de perfil do Google.
 */
const { getFirebaseAdmin } = require('./_firebaseAdmin');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const { db } = getFirebaseAdmin();
    const snap = await db.collection('leaderboard').get();

    const entries = [];
    let totalCompletions = 0;

    snap.forEach((doc) => {
      const d = doc.data();
      const completions = Math.max(1, Number(d.completionsCount) || 1);
      totalCompletions += completions;

      // Privacidade: exibe apenas o nickname; se for registro legado sem nickname, mascara como OPERADOR_XXXX
      const rawNick = String(d.nickname || '').trim();
      const safeNick = rawNick || `OPERADOR_${doc.id.slice(0, 4).toUpperCase()}`;

      entries.push({
        nickname: safeNick,
        displayName: safeNick,
        durationSec: Math.max(1, Number(d.durationSec) || 0),
        attempts: Math.max(50, Number(d.attempts) || 50),
        completionsCount: completions,
        completedAt: Number(d.completedAt) || 0,
      });
    });

    entries.sort((a, b) => {
      if (a.durationSec !== b.durationSec) return a.durationSec - b.durationSec;
      if (a.attempts !== b.attempts) return a.attempts - b.attempts;
      return a.completedAt - b.completedAt;
    });

    const ranked = entries.slice(0, 100).map((item, idx) => ({
      rank: idx + 1,
      ...item,
    }));

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json({
      ok: true,
      totalCompletions,
      uniqueFinishers: entries.length,
      entries: ranked,
    });
  } catch (err) {
    console.error('[ranking] erro:', err);
    return res.status(500).json({ error: err.message || 'Erro ao carregar o ranking.' });
  }
};
