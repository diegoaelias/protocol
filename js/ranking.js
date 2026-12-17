/**
 * VANCE PROTOCOL — Tela Pública de Ranking / Hall da Fama (js/ranking.js)
 */

const completionsEl = document.getElementById('stat-completions');
const finishersEl = document.getElementById('stat-finishers');
const podiumEl = document.getElementById('podium-grid');
const tbodyEl = document.getElementById('ranking-tbody');
const statusEl = document.getElementById('ranking-status');
const refreshBtn = document.getElementById('btn-refresh-ranking');

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDuration(totalSec) {
  const sec = Math.max(1, Math.floor(Number(totalSec) || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

function renderAvatar(entry, small = false) {
  const cls = small ? 'avatar avatar-sm' : 'avatar';
  if (entry.photoURL) {
    return `<img src="${esc(entry.photoURL)}" alt="" class="${cls}" referrerpolicy="no-referrer" />`;
  }
  const initial = (entry.displayName || 'O').trim().charAt(0).toUpperCase();
  return `<span class="${cls} mono">${esc(initial)}</span>`;
}

async function loadRanking() {
  if (statusEl) statusEl.textContent = 'Carregando...';
  try {
    const resp = await fetch('/api/ranking');
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      throw new Error(data.error || `Erro HTTP ${resp.status}`);
    }

    completionsEl.textContent = String(data.totalCompletions ?? 0);
    finishersEl.textContent = String(data.uniqueFinishers ?? 0);

    const entries = data.entries || [];
    if (statusEl) {
      statusEl.textContent = `${entries.length} operador(es) listado(s)`;
    }

    // Pódio Top 3
    const medals = ['🥇 #1', '🥈 #2', '🥉 #3'];
    const top3 = entries.slice(0, 3);
    if (!top3.length) {
      podiumEl.innerHTML = '';
    } else {
      podiumEl.innerHTML = top3
        .map(
          (e, i) => `
          <article class="podium-card rank-${i + 1}">
            <div class="podium-medal mono">${medals[i]}</div>
            ${renderAvatar(e, false)}
            <div class="podium-name">${esc(e.displayName)}</div>
            <div class="podium-time mono">${formatDuration(e.durationSec)}</div>
            <div class="podium-meta mono">${e.attempts} tentativas · ${e.completionsCount}x finalizado</div>
          </article>
        `
        )
        .join('');
    }

    // Tabela
    if (!entries.length) {
      tbodyEl.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state">
            Nenhum operador completou todas as 50 fases ainda.<br/>
            <strong>Seja o primeiro a resgatar a Dra. Amanda Salles!</strong>
          </td>
        </tr>
      `;
    } else {
      tbodyEl.innerHTML = entries
        .map((e) => {
          const medal = e.rank === 1 ? '🥇' : e.rank === 2 ? '🥈' : e.rank === 3 ? '🥉' : `#${e.rank}`;
          const dateStr = e.completedAt ? new Date(e.completedAt).toLocaleDateString('pt-BR') : '—';
          return `
            <tr>
              <td class="mono" style="font-weight:700;">${medal}</td>
              <td>
                <div class="player-cell">
                  ${renderAvatar(e, true)}
                  <span>${esc(e.displayName)}</span>
                </div>
              </td>
              <td class="mono" style="color:#4ade80; font-weight:700;">${formatDuration(e.durationSec)}</td>
              <td class="mono">${e.attempts}</td>
              <td class="mono">${e.completionsCount}x</td>
              <td class="mono" style="color:var(--muted); font-size:12px;">${dateStr}</td>
            </tr>
          `;
        })
        .join('');
    }
  } catch (err) {
    if (statusEl) statusEl.textContent = 'Erro ao carregar';
    tbodyEl.innerHTML = `<tr><td colspan="6" class="empty-state" style="color:#f87171;">${esc(err.message || 'Falha ao buscar ranking.')}</td></tr>`;
  }
}

refreshBtn?.addEventListener('click', loadRanking);
loadRanking();
