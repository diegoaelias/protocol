/**
 * VANCE PROTOCOL — Painel Administrativo (js/admin.js)
 */
import {
  onOperatorAuthChange,
  loginWithGoogle,
  logoutOperator,
  getOperatorIdToken,
} from './firebaseClient.js';

const gateEl = document.getElementById('admin-gate');
const gateStatusEl = document.getElementById('admin-gate-status');
const loginBtn = document.getElementById('admin-login-btn');
const dashEl = document.getElementById('admin-dashboard');
const userPill = document.getElementById('admin-user-pill');
const syncPill = document.getElementById('admin-sync-pill');
const refreshBtn = document.getElementById('admin-refresh-btn');
const logoutBtn = document.getElementById('admin-logout-btn');

const bugsTbody = document.getElementById('bugs-tbody');
const playersTbody = document.getElementById('players-tbody');
const promosTbody = document.getElementById('promos-tbody');
const promoForm = document.getElementById('promo-create-form');
const promoCodeInput = document.getElementById('promo-code-input');
const promoRewardSelect = document.getElementById('promo-reward-select');
const promoMaxUsesInput = document.getElementById('promo-maxuses-input');
const promoNoteInput = document.getElementById('promo-note-input');
const promoStatusEl = document.getElementById('promo-form-status');
const promoGenBtn = document.getElementById('promo-gen-btn');
const promoCreateBtn = document.getElementById('promo-create-btn');
const filterOpenBtn = document.getElementById('filter-bugs-open');
const filterAllBtn = document.getElementById('filter-bugs-all');

let latestData = null;
let bugFilter = 'open';
let pollTimer = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatAgo(ts, now) {
  if (!ts) return '—';
  const diffSec = Math.max(0, Math.floor((now - ts) / 1000));
  if (diffSec < 60) return `há ${diffSec}s`;
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `há ${min} min`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `há ${hrs}h`;
  return new Date(ts).toLocaleString('pt-BR');
}

function formatBRL(val) {
  return Number(val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function renderDashboard(data) {
  latestData = data;
  const { summary, players, bugs, promoCodes = [], serverTime } = data;

  document.getElementById('kpi-online').textContent = summary.onlinePlayers;
  document.getElementById('kpi-total').textContent = summary.totalPlayers;
  document.getElementById('kpi-completed').textContent = summary.completedPlayers;
  document.getElementById('kpi-bugs').textContent = summary.openBugs;
  document.getElementById('kpi-bugs-sub').textContent = `${summary.totalBugs} relatos no total`;
  document.getElementById('kpi-revenue').textContent = formatBRL(summary.totalRevenue);
  document.getElementById('kpi-orders-sub').textContent = `${summary.paidOrders} pedido(s) pago(s)`;

  if (syncPill) {
    syncPill.textContent = `Atualizado ${new Date(serverTime).toLocaleTimeString('pt-BR')}`;
  }

  // Render Códigos Promocionais
  if (promosTbody) {
    if (!promoCodes.length) {
      promosTbody.innerHTML = '<tr><td colspan="6" class="empty-row">Nenhum código cadastrado ainda. Crie acima para presentear jogadores!</td></tr>';
    } else {
      promosTbody.innerHTML = promoCodes
        .map((p) => {
          const exhausted = p.usedCount >= p.maxUses;
          const badgeCls = !p.active ? 'off' : exhausted ? 'resolved' : 'on';
          const badgeTxt = !p.active ? 'INATIVO' : exhausted ? 'ESGOTADO' : 'ATIVO';
          return `
            <tr>
              <td class="mono" style="font-weight:700; color:#4ade80;">${esc(p.code)}</td>
              <td class="mono">${esc(p.rewardLabel)}</td>
              <td class="mono">${p.usedCount} / ${p.maxUses}</td>
              <td><span class="badge ${badgeCls}">${badgeTxt}</span></td>
              <td style="color:var(--muted); font-size:12px;">${esc(p.note || '—')}</td>
              <td style="display:flex; gap:6px; flex-wrap:wrap;">
                <button class="btn small" data-copy-promo="${esc(p.code)}" type="button">📋 Copiar</button>
                <button class="btn small" data-toggle-promo="${esc(p.code)}" data-next-active="${p.active ? '0' : '1'}" type="button">
                  ${p.active ? 'Pausar' : 'Ativar'}
                </button>
                <button class="btn small" data-del-promo="${esc(p.code)}" type="button" style="color:#f87171;">Excluir</button>
              </td>
            </tr>
          `;
        })
        .join('');

      promosTbody.querySelectorAll('[data-copy-promo]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-copy-promo');
          navigator.clipboard?.writeText(code).catch(() => {});
          const prev = btn.textContent;
          btn.textContent = '✓ Copiado';
          setTimeout(() => (btn.textContent = prev), 1400);
        });
      });

      promosTbody.querySelectorAll('[data-toggle-promo]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const code = btn.getAttribute('data-toggle-promo');
          const active = btn.getAttribute('data-next-active') === '1';
          btn.disabled = true;
          try {
            const token = await getOperatorIdToken();
            await fetch('/api/admin-stats', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ action: 'toggle_promo', code, active }),
            });
            await fetchStats();
          } finally {
            btn.disabled = false;
          }
        });
      });

      promosTbody.querySelectorAll('[data-del-promo]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const code = btn.getAttribute('data-del-promo');
          if (!confirm(`Excluir permanentemente o código "${code}"?`)) return;
          btn.disabled = true;
          try {
            const token = await getOperatorIdToken();
            await fetch('/api/admin-stats', {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ code }),
            });
            await fetchStats();
          } finally {
            btn.disabled = false;
          }
        });
      });
    }
  }

  // Render Bugs
  const visibleBugs = bugFilter === 'open' ? bugs.filter((b) => b.status === 'open') : bugs;
  if (!visibleBugs.length) {
    bugsTbody.innerHTML = `<tr><td colspan="7" class="empty-row">${
      bugFilter === 'open' ? 'Nenhum bug em aberto.' : 'Nenhum bug reportado ainda.'
    }</td></tr>`;
  } else {
    bugsTbody.innerHTML = visibleBugs
      .map((b) => {
        const isOpen = b.status === 'open';
        return `
          <tr>
            <td><span class="badge ${isOpen ? 'open' : 'resolved'}">${isOpen ? 'ABERTO' : 'RESOLVIDO'}</span></td>
            <td class="mono">Fase ${String(b.currentLevel).padStart(2, '0')}</td>
            <td>${esc(b.category)}</td>
            <td style="max-width:380px; white-space:pre-wrap; line-height:1.45;">${esc(b.description)}</td>
            <td>
              <div>${esc(b.displayName)}</div>
              <div class="mono" style="font-size:11px; color:var(--muted);">${esc(b.email)}</div>
            </td>
            <td class="mono" style="font-size:11.5px; color:var(--muted);">${
              b.createdAt ? new Date(b.createdAt).toLocaleString('pt-BR') : '—'
            }</td>
            <td>
              <button class="btn small" data-bug-id="${esc(b.id)}" data-next-status="${isOpen ? 'resolved' : 'open'}" type="button">
                ${isOpen ? '✓ Resolver' : '↺ Reabrir'}
              </button>
            </td>
          </tr>
        `;
      })
      .join('');

    bugsTbody.querySelectorAll('[data-bug-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const bugId = btn.getAttribute('data-bug-id');
        const status = btn.getAttribute('data-next-status');
        btn.disabled = true;
        try {
          const token = await getOperatorIdToken();
          const resp = await fetch('/api/admin-stats', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ bugId, status }),
          });
          if (resp.ok) {
            await fetchStats();
          }
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  // Render Players
  if (!players.length) {
    playersTbody.innerHTML = '<tr><td colspan="6" class="empty-row">Nenhum player registrado ainda.</td></tr>';
  } else {
    playersTbody.innerHTML = players
      .map((p) => {
        const lvlLabel = p.act5Completed || p.currentLevel > 50 ? '50/50 ✓' : `${String(p.currentLevel).padStart(2, '0')}/50`;
        const hintsLabel = p.unlimitedHints ? '∞ Ilimitado' : String(p.hintCredits);
        return `
          <tr>
            <td><span class="badge ${p.isOnline ? 'on' : 'off'}">${p.isOnline ? '● ONLINE' : 'OFFLINE'}</span></td>
            <td>
              <div>${esc(p.displayName)}</div>
              <div class="mono" style="font-size:11px; color:var(--muted);">${esc(p.email)}</div>
            </td>
            <td class="mono">${lvlLabel}</td>
            <td class="mono">${hintsLabel}</td>
            <td class="mono">${p.attempts}</td>
            <td class="mono" style="font-size:12px; color:var(--muted);">${formatAgo(p.lastVisitAt, serverTime)}</td>
          </tr>
        `;
      })
      .join('');
  }
}

async function fetchStats() {
  try {
    const token = await getOperatorIdToken();
    const resp = await fetch('/api/admin-stats', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      throw new Error(data.error || `Erro HTTP ${resp.status}`);
    }
    gateEl.classList.add('hidden');
    dashEl.classList.remove('hidden');
    renderDashboard(data);
    return true;
  } catch (err) {
    dashEl.classList.add('hidden');
    gateEl.classList.remove('hidden');
    gateStatusEl.style.color = '#f87171';
    gateStatusEl.textContent = err.message || 'Acesso negado.';
    return false;
  }
}

function startPolling() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(fetchStats, 15000);
}

filterOpenBtn?.addEventListener('click', () => {
  bugFilter = 'open';
  filterOpenBtn.classList.add('primary');
  filterAllBtn.classList.remove('primary');
  if (latestData) renderDashboard(latestData);
});

filterAllBtn?.addEventListener('click', () => {
  bugFilter = 'all';
  filterAllBtn.classList.add('primary');
  filterOpenBtn.classList.remove('primary');
  if (latestData) renderDashboard(latestData);
});

refreshBtn?.addEventListener('click', () => fetchStats());

promoGenBtn?.addEventListener('click', () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  if (promoCodeInput) promoCodeInput.value = `VANCE-${suffix}`;
});

promoForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = (promoCodeInput?.value || '').trim().toUpperCase();
  const rewardType = promoRewardSelect?.value || 'pack_5';
  const maxUses = Math.max(1, Number(promoMaxUsesInput?.value) || 1);
  const note = (promoNoteInput?.value || '').trim();

  if (promoCreateBtn) promoCreateBtn.disabled = true;
  if (promoStatusEl) {
    promoStatusEl.style.color = '#38bdf8';
    promoStatusEl.textContent = 'Criando código...';
  }

  try {
    const token = await getOperatorIdToken();
    const resp = await fetch('/api/admin-stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ code, rewardType, maxUses, note }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) throw new Error(data.error || 'Falha ao criar código.');

    if (promoCodeInput) promoCodeInput.value = '';
    if (promoNoteInput) promoNoteInput.value = '';
    if (promoMaxUsesInput) promoMaxUsesInput.value = '1';
    if (promoStatusEl) {
      promoStatusEl.style.color = '#4ade80';
      promoStatusEl.textContent = `✓ Código "${data.promo.code}" (${data.promo.rewardLabel}) criado com sucesso!`;
    }
    await fetchStats();
  } catch (err) {
    if (promoStatusEl) {
      promoStatusEl.style.color = '#f87171';
      promoStatusEl.textContent = `Erro: ${err.message || err}`;
    }
  } finally {
    if (promoCreateBtn) promoCreateBtn.disabled = false;
  }
});

logoutBtn?.addEventListener('click', async () => {
  if (pollTimer) clearInterval(pollTimer);
  await logoutOperator();
  window.location.reload();
});

loginBtn?.addEventListener('click', async () => {
  loginBtn.disabled = true;
  gateStatusEl.style.color = '#94a3b8';
  gateStatusEl.textContent = 'Abrindo login Google...';
  try {
    await loginWithGoogle();
  } catch (err) {
    loginBtn.disabled = false;
    gateStatusEl.style.color = '#f87171';
    gateStatusEl.textContent = err.message || 'Falha no login Google.';
  }
});

onOperatorAuthChange(async (user) => {
  if (!user) {
    if (pollTimer) clearInterval(pollTimer);
    dashEl.classList.add('hidden');
    gateEl.classList.remove('hidden');
    loginBtn.disabled = false;
    return;
  }
  if (userPill) userPill.textContent = user.email || user.displayName || 'Admin';
  gateStatusEl.style.color = '#38bdf8';
  gateStatusEl.textContent = `Verificando permissão de ${user.email}...`;
  const ok = await fetchStats();
  if (ok) startPolling();
  else loginBtn.disabled = false;
});
