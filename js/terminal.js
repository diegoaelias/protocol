/**
 * VANCE PROTOCOL — Terminal Clandestino de Amanda (js/terminal.js)
 * Janela flutuante fixa no canto inferior direito (380x440), borda verde-fósforo #22C55E,
 * Painel de Status dos 3 Estágios do Vance Protocol, histórico reativo aos arquivos abertos
 * (sem nunca dar dicas técnicas de navegador) e input CHAVE >.
 */

import { audio } from './audio.js';
import { hasZeroWidth, decodeZeroWidth } from './os/diagnostics.js';

export function normalizeKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

export class AmandaTerminal {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.el = document.getElementById('amanda-terminal');
    this.messagesEl = document.getElementById('amanda-messages');
    this.formEl = document.getElementById('amanda-form');
    this.inputEl = document.getElementById('amanda-key-input');
    this.levelBadgeEl = document.getElementById('amanda-level-badge');
    this.hintBtn = document.getElementById('amanda-hint-btn');
    this.minimizeBtn = document.getElementById('amanda-minimize-btn');

    // Painel dos 3 estágios do Vance Protocol
    this.stage1El = document.getElementById('proto-stage-1');
    this.stage2El = document.getElementById('proto-stage-2');
    this.stage3El = document.getElementById('proto-stage-3');

    this.shownReactions = new Set();
    this.hypoxiaLevel = 0; // 0: normal, 1: <20%, 2: <10%, 3: <3%
    this.disconnected = false;
    this._bindEvents();
  }

  show() {
    this.el?.classList.remove('hidden');
    this.el?.classList.remove('minimized');
    setTimeout(() => this.inputEl?.focus(), 120);
  }

  focus() {
    this.el?.classList.remove('minimized');
    if (this.minimizeBtn) this.minimizeBtn.textContent = '_';
    document.getElementById('taskbar-amanda-btn')?.classList.remove('has-unread');
    this.inputEl?.focus();
  }

  minimize() {
    if (!this.el) return;
    this.el.classList.add('minimized');
    if (this.minimizeBtn) this.minimizeBtn.textContent = '▴';
  }

  toggleMinimize() {
    if (!this.el) return;
    const isMin = this.el.classList.toggle('minimized');
    if (this.minimizeBtn) this.minimizeBtn.textContent = isMin ? '▴' : '_';
    if (!isMin) {
      document.getElementById('taskbar-amanda-btn')?.classList.remove('has-unread');
    }
  }

  setLevelBadge(levelNum, total = 50) {
    if (!this.levelBadgeEl) return;
    const padded = String(levelNum).padStart(2, '0');
    this.levelBadgeEl.textContent = `FASE ${padded}/${total}`;
  }

  /**
   * Exibe o saldo real de créditos de dicas no botão [PISTA] (sem bloqueio de 3 min)
   */
  setHintBalance(credits = 5, unlimited = false) {
    if (!this.hintBtn) return;
    if (!this.disconnected) this.hintBtn.disabled = false;
    this.hintBtn.classList.remove('empty', 'unlimited');

    if (unlimited) {
      this.hintBtn.textContent = 'PISTA (∞)';
      this.hintBtn.classList.add('unlimited');
      this.hintBtn.title = 'Passe Operador ativo — dicas ilimitadas nas 50 fases';
    } else if (credits > 0) {
      this.hintBtn.textContent = `PISTA (${credits})`;
      this.hintBtn.title = `Solicitar dica desta fase (${credits} crédito(s) restante(s))`;
    } else {
      this.hintBtn.textContent = 'PISTA (0) +';
      this.hintBtn.classList.add('empty');
      this.hintBtn.title = 'Sem créditos de dica — clique para adquirir mais pacotes';
    }
  }

  /**
   * Atualiza o Painel de Status dos 3 estágios do Vance Protocol:
   * [1] BACKUP DE ARQUIVOS (0% -> 100%)
   * [2] RESET DE FÁBRICA (BLOQUEADO -> EXECUTADO)
   * [3] OXIGÊNIO & PORTAS (CRÍTICO -> NORMALIZADO)
   */
  updateProtocolStatus({ backupPct = 0, factoryReset = 'BLOQUEADO', oxygenDoors = 'CRÍTICO' } = {}) {
    if (this.stage1El) {
      const pct = Math.max(0, Math.min(100, Math.round(backupPct)));
      this.stage1El.textContent = `${pct}%`;
      this.stage1El.className = `proto-val ${pct >= 100 ? 'done' : 'active'}`;
    }

    if (this.stage2El) {
      this.stage2El.textContent = factoryReset;
      this.stage2El.className = `proto-val ${
        factoryReset === 'EXECUTADO' ? 'done' : factoryReset === 'EM CURSO' ? 'active' : 'locked'
      }`;
    }

    if (this.stage3El) {
      this.stage3El.textContent = oxygenDoors;
      this.stage3El.className = `proto-val ${
        oxygenDoors === 'NORMALIZADO' ? 'done' : oxygenDoors === 'PARCIAL' ? 'locked' : 'critical'
      }`;
    }
  }

  clearReactions() {
    this.shownReactions.clear();
  }

  /**
   * Define o nível de deterioração de fala por hipóxia (0 a 3)
   */
  setHypoxiaLevel(level = 0) {
    this.hypoxiaLevel = Math.max(0, Math.min(3, Number(level) || 0));
  }

  /**
   * Aplica pausas respiratórias, pequenos erros de digitação (<20%) ou frases curtas ofegantes (<3%)
   */
  _applyHypoxiaSpeech(text) {
    if (!text || this.hypoxiaLevel <= 0) return text;

    if (this.hypoxiaLevel >= 3) {
      // < 3.0% O2: frases curtas e ofegantes
      const words = text.trim().split(/\s+/).slice(0, 9);
      const gasped = words.map((w, i) => (i > 0 && i % 3 === 0 ? `... ${w}` : w)).join(' ');
      return `${gasped}... sem ar... rápido...`;
    }

    // < 20.0% / < 10.0% O2: pausas respiratórias "..." e pequenos erros de digitação ocasionais
    let out = text.replace(/,\s+/g, '... ').replace(/\.\s+/g, '... ');
    const words = out.split(' ');
    let typos = 0;
    const maxTypos = this.hypoxiaLevel >= 2 ? 2 : 1;

    const mutated = words.map((w, idx) => {
      if (typos >= maxTypos || w.length < 5 || /[^a-zA-ZÀ-ÿ]/.test(w)) return w;
      if ((idx + w.length) % 7 === 0) {
        typos++;
        const pos = Math.floor(w.length / 2);
        return w.slice(0, pos - 1) + w[pos] + w[pos - 1] + w.slice(pos + 1);
      }
      return w;
    });

    return mutated.join(' ');
  }

  /**
   * Desconecta o Terminal de Amanda no Game Over
   */
  disconnect() {
    this.disconnected = true;
    this.el?.classList.add('disconnected');
    this.el?.classList.remove('minimized');
    if (this.inputEl) {
      this.inputEl.disabled = true;
      this.inputEl.value = '';
      this.inputEl.placeholder = '[CONEXÃO ENCERRADA — SEM RESPOSTA]';
    }
    const submitBtn = this.formEl?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    if (this.hintBtn) this.hintBtn.disabled = true;
    this.addMessage('[CONEXÃO ENCERRADA — SEM RESPOSTA]', 'error', 'PORTA SERIAL /dev/ttyS4');
  }

  /**
   * Reconecta o Terminal de Amanda ao restaurar checkpoint de Ato
   */
  reconnect() {
    this.disconnected = false;
    this.el?.classList.remove('disconnected');
    if (this.inputEl) {
      this.inputEl.disabled = false;
      this.inputEl.placeholder = 'Insira a chave...';
    }
    const submitBtn = this.formEl?.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = false;
  }

  /**
   * Adiciona mensagem ao histórico do terminal
   * type: 'amanda' | 'user' | 'system' | 'hint' | 'error'
   */
  addMessage(text, type = 'amanda', senderLabel = null) {
    if (!this.messagesEl) return;

    const labels = {
      amanda: 'DRA. AMANDA SALLES',
      user: 'OPERADOR (VOCÊ)',
      system: 'VANCE_PROTOCOL.SH',
      hint: 'MEMÓRIA // AMANDA',
      error: 'SISTEMA DE CONTENÇÃO',
    };

    const renderedText = type === 'amanda' ? this._applyHypoxiaSpeech(text) : text;

    const msg = document.createElement('div');
    msg.className = `amanda-msg ${type}`;
    msg.innerHTML = `
      <div class="amanda-msg-sender">${senderLabel || labels[type] || 'AMANDA'}</div>
      <div class="amanda-msg-body"></div>
    `;
    msg.querySelector('.amanda-msg-body').textContent = renderedText;
    this.messagesEl.appendChild(msg);
    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;

    if (type === 'amanda') {
      audio.playNotificationPing();
      if (this.el?.classList.contains('minimized')) {
        document.getElementById('taskbar-amanda-btn')?.classList.add('has-unread');
      }
    }
  }

  /**
   * Dispara diálogo reativo uma única vez por arquivo/evento dentro da fase atual
   */
  reactOnce(reactionId, text) {
    if (this.shownReactions.has(reactionId)) return;
    this.shownReactions.add(reactionId);
    this.addMessage(text, 'amanda');
  }

  flash(kind = 'success') {
    if (!this.el) return;
    const cls = kind === 'error' ? 'flash-error' : 'flash-success';
    this.el.classList.add(cls);
    setTimeout(() => this.el.classList.remove(cls), 550);
  }

  _bindEvents() {
    this.minimizeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.playKeyClick(100);
      this.toggleMinimize();
    });

    this.el?.querySelector('.amanda-term-header')?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (window.innerWidth <= 768 || this.el.classList.contains('minimized')) {
        audio.playKeyClick(100);
        this.toggleMinimize();
      }
    });

    this.hintBtn?.addEventListener('click', () => {
      audio.playKeyClick(160);
      this.el.classList.remove('minimized');
      this.callbacks.onRequestHint?.();
    });

    this.inputEl?.addEventListener('keydown', (e) => {
      if (e.key.length === 1 || e.key === 'Backspace') {
        audio.playKeyClick(Math.random() * 140 - 70);
      }
    });

    // Fase 06: Decodificação automática no buffer do terminal quando o jogador cola caracteres Zero-Width
    this.inputEl?.addEventListener('paste', (e) => {
      const pasted = e.clipboardData?.getData('text') || '';
      if (hasZeroWidth(pasted)) {
        e.preventDefault();
        const decoded = decodeZeroWidth(pasted);
        if (decoded) {
          this.inputEl.value = decoded;
          this.addMessage(
            `[PARSER DE ENTRADA] Sequência oculta extraída da área de transferência: "${decoded}"`,
            'system'
          );
          audio.playSuccessChime();
        }
      }
    });

    this.formEl?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.disconnected) return;
      const raw = this.inputEl.value;
      if (!raw.trim() && !hasZeroWidth(raw)) return;

      let candidate = raw;
      if (hasZeroWidth(raw)) {
        const dec = decodeZeroWidth(raw);
        if (dec) candidate = dec;
      }

      this.inputEl.value = '';
      this.addMessage(candidate.trim(), 'user');
      this.callbacks.onSubmitKey?.(candidate);
    });
  }
}
