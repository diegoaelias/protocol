/**
 * PROTOCOLO AMANDA — Painel Embutido [ ? F12 / DIAGNÓSTICO ]
 * Simula Inspetor DOM/CSS (incluindo Comentários HTML reais), Editor de LocalStorage
 * e Console interativo em paralelo com o DevTools real do navegador.
 */

import { audio } from '../audio.js';

// Codec Zero-Width Unicode (Fase 06: caracteres invisíveis U+200B e U+200C)
const ZW_ZERO = '\u200B'; // Zero-Width Space -> bit 0
const ZW_ONE = '\u200C';  // Zero-Width Non-Joiner -> bit 1
const ZW_SEP = '\u200D';  // Zero-Width Joiner -> separador de caractere

export function encodeZeroWidth(text) {
  return [...text]
    .map((ch) =>
      ch
        .charCodeAt(0)
        .toString(2)
        .padStart(8, '0')
        .replace(/0/g, ZW_ZERO)
        .replace(/1/g, ZW_ONE)
    )
    .join(ZW_SEP);
}

export function hasZeroWidth(str) {
  return /[\u200B\u200C\u200D]/.test(str || '');
}

export function decodeZeroWidth(str) {
  if (!str || !hasZeroWidth(str)) return '';
  const cleaned = str.replace(/[^\u200B\u200C\u200D]/g, '');
  if (!cleaned) return '';
  const chunks = cleaned.split(ZW_SEP).filter(Boolean);
  let out = '';
  for (const chunk of chunks) {
    const bits = chunk.replace(/\u200B/g, '0').replace(/\u200C/g, '1');
    if (bits.length >= 7) {
      const code = parseInt(bits, 2);
      if (!Number.isNaN(code) && code >= 32 && code <= 126) {
        out += String.fromCharCode(code);
      }
    }
  }
  return out;
}

export class DiagnosticsPanel {
  constructor(windowManager, callbacks = {}) {
    this.wm = windowManager;
    this.callbacks = callbacks;
    this.isOpen = false;
    this.selectedNode = null;
    this.nodeRegistry = []; // index -> real DOM Node

    this.drawer = document.getElementById('diagnostics-drawer');
    this.toggleBtn = document.getElementById('diag-toggle-btn');
    this.closeBtn = document.getElementById('diag-close-btn');
    this.refreshBtn = document.getElementById('diag-refresh-btn');
    this.scopeSelect = document.getElementById('diag-scope-select');
    this.domTreeEl = document.getElementById('diag-dom-tree');
    this.nodeInspectorEl = document.getElementById('diag-node-inspector');
    this.docTitlePill = document.getElementById('diag-doc-title-pill');

    this.lsKeyInput = document.getElementById('diag-ls-key');
    this.lsValInput = document.getElementById('diag-ls-val');
    this.lsAddBtn = document.getElementById('diag-ls-add');
    this.lsListEl = document.getElementById('diag-storage-list');

    this.consoleOutputEl = document.getElementById('diag-console-output');
    this.consoleForm = document.getElementById('diag-console-form');
    this.consoleInput = document.getElementById('diag-console-input');

    this._bindEvents();
    this.syncDocumentTitle();
    this.log('VanceOS Diagnostics v4.2 inicializado. Digite "help" para comandos ou cole textos suspeitos.', 'info');
  }

  toggle(forceState = null) {
    const next = forceState !== null ? Boolean(forceState) : !this.isOpen;
    this.isOpen = next;
    this.drawer.classList.toggle('hidden', !this.isOpen);
    this.toggleBtn.classList.toggle('active', this.isOpen);
    audio.playKeyClick(150);

    if (this.isOpen) {
      this.refresh();
      this.callbacks.onOpen?.();
    }
  }

  syncDocumentTitle() {
    if (this.docTitlePill) {
      this.docTitlePill.textContent = `title: ${document.title}`;
    }
  }

  log(message, type = 'info') {
    if (!this.consoleOutputEl) return;
    const entry = document.createElement('div');
    entry.className = `console-entry ${type}`;
    const time = new Date().toLocaleTimeString('pt-BR', { hour12: false });
    entry.textContent = `[${time}] ${message}`;
    this.consoleOutputEl.appendChild(entry);
    this.consoleOutputEl.scrollTop = this.consoleOutputEl.scrollHeight;
  }

  refresh() {
    this.syncDocumentTitle();
    this._refreshScopeOptions();
    this._renderDomTree();
    this._renderLocalStorage();
  }

  _refreshScopeOptions() {
    if (!this.scopeSelect) return;
    const prevVal = this.scopeSelect.value;
    const wins = this.wm.getAllWindows();
    const focused = this.wm.getFocusedWindow();

    this.scopeSelect.innerHTML = '';
    for (const w of wins) {
      const opt = document.createElement('option');
      opt.value = w.id;
      opt.textContent = `${w.icon} ${w.title}`;
      this.scopeSelect.appendChild(opt);
    }

    const desktopOpt = document.createElement('option');
    desktopOpt.value = '__desktop__';
    desktopOpt.textContent = '🖥 VanceOS (Root)';
    this.scopeSelect.appendChild(desktopOpt);

    if (focused && wins.some(w => w.id === focused.id)) {
      this.scopeSelect.value = focused.id;
    } else if (prevVal && [...this.scopeSelect.options].some(o => o.value === prevVal)) {
      this.scopeSelect.value = prevVal;
    } else if (wins.length > 0) {
      this.scopeSelect.value = wins[0].id;
    } else {
      this.scopeSelect.value = '__desktop__';
    }
  }

  _getScopeRoot() {
    const scopeId = this.scopeSelect?.value;
    if (scopeId && scopeId !== '__desktop__') {
      const win = this.wm.getWindow(scopeId);
      if (win) return win.contentEl;
    }
    return document.getElementById('windows-layer');
  }

  _renderDomTree() {
    if (!this.domTreeEl) return;
    this.domTreeEl.innerHTML = '';
    this.nodeRegistry = [];
    const root = this._getScopeRoot();

    if (!root || root.childNodes.length === 0) {
      this.domTreeEl.innerHTML = '<p class="diag-empty">Nenhuma janela aberta para inspecionar. Abra um aplicativo (ex: V-Docs, V-Mail).</p>';
      return;
    }

    const walk = (node, depth) => {
      if (depth > 8) return;

      if (node.nodeType === Node.COMMENT_NODE) {
        const idx = this.nodeRegistry.push(node) - 1;
        const row = document.createElement('div');
        row.className = 'dom-node-row dom-comment';
        row.style.paddingLeft = `${depth * 14 + 6}px`;
        row.dataset.nodeIdx = String(idx);
        row.textContent = `<!-- ${node.nodeValue.trim()} -->`;
        this.domTreeEl.appendChild(row);
        return;
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const idx = this.nodeRegistry.push(node) - 1;
        const tag = node.tagName.toLowerCase();
        const row = document.createElement('div');
        row.className = 'dom-node-row';
        if (this.selectedNode === node) row.classList.add('selected');
        row.style.paddingLeft = `${depth * 14 + 6}px`;
        row.dataset.nodeIdx = String(idx);

        // Monta visualização compacta de atributos importantes
        const attrsHtml = [];
        for (const attr of [...node.attributes]) {
          if (['id', 'class', 'alt', 'src', 'style'].includes(attr.name) || attr.name.startsWith('data-')) {
            const safeVal = attr.value.length > 42 ? attr.value.slice(0, 42) + '…' : attr.value;
            attrsHtml.push(
              ` <span class="dom-attr-name">${this._esc(attr.name)}</span>="<span class="dom-attr-val">${this._esc(safeVal)}</span>"`
            );
          }
        }

        // Preview de texto direto se folha
        let textPreview = '';
        if (node.children.length === 0 && node.textContent) {
          const t = node.textContent.trim();
          if (t) {
            textPreview = ` <span class="dom-text-preview">${this._esc(t.slice(0, 36))}${t.length > 36 ? '…' : ''}</span>`;
          } else if (hasZeroWidth(node.textContent)) {
            textPreview = ` <span class="dom-comment">[ZERO-WIDTH UNICODE DETECTADO]</span>`;
          }
        }

        row.innerHTML = `<span class="dom-tag">&lt;${tag}</span>${attrsHtml.join('')}<span class="dom-tag">&gt;</span>${textPreview}`;
        this.domTreeEl.appendChild(row);

        for (const child of node.childNodes) {
          if (child.nodeType === Node.ELEMENT_NODE || child.nodeType === Node.COMMENT_NODE) {
            walk(child, depth + 1);
          }
        }
      }
    };

    for (const child of root.childNodes) {
      if (child.nodeType === Node.ELEMENT_NODE || child.nodeType === Node.COMMENT_NODE) {
        walk(child, 0);
      }
    }
  }

  _inspectNode(node) {
    this.selectedNode = node;
    if (!this.nodeInspectorEl) return;

    if (node.nodeType === Node.COMMENT_NODE) {
      this.nodeInspectorEl.innerHTML = `
        <div class="diag-prop-group">
          <div class="diag-prop-title">Comentário HTML Real (Node.COMMENT_NODE)</div>
          <div class="dom-comment" style="padding:8px; border-radius:4px; white-space:pre-wrap;">&lt;!-- ${this._esc(node.nodeValue)} --&gt;</div>
        </div>
      `;
      return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const computed = window.getComputedStyle(node);
    const attrs = [...node.attributes];
    const directText = node.textContent || '';
    const zwDecoded = hasZeroWidth(directText) ? decodeZeroWidth(directText) : '';

    let attrsRows = '';
    if (attrs.length === 0) {
      attrsRows = '<div class="diag-empty">Nenhum atributo definido.</div>';
    } else {
      attrsRows = attrs
        .map(
          (a) =>
            `<div><span class="dom-attr-name">${this._esc(a.name)}</span>: <span class="dom-attr-val">"${this._esc(a.value)}"</span></div>`
        )
        .join('');
    }

    const colorVal = node.style.color || computed.color;
    const bgVal = node.style.backgroundColor || computed.backgroundColor;
    const isTransparentText =
      node.style.color === 'transparent' ||
      computed.color === 'rgba(0, 0, 0, 0)' ||
      computed.color === 'transparent';

    this.nodeInspectorEl.innerHTML = `
      <div class="diag-prop-group">
        <div class="diag-prop-title">Elemento &lt;${node.tagName.toLowerCase()}&gt; — Atributos</div>
        ${attrsRows}
      </div>

      <div class="diag-prop-group">
        <div class="diag-prop-title">Estilos CSS (Edite ao vivo)</div>
        <div class="diag-css-row">
          <label for="css-edit-color">color:</label>
          <input id="css-edit-color" type="text" value="${this._esc(colorVal)}" />
        </div>
        <div class="diag-css-row">
          <label for="css-edit-bg">background:</label>
          <input id="css-edit-bg" type="text" value="${this._esc(bgVal)}" />
        </div>
        <div class="diag-css-row">
          <label for="css-edit-opacity">opacity:</label>
          <input id="css-edit-opacity" type="text" value="${this._esc(node.style.opacity || computed.opacity)}" />
        </div>
        <div class="diag-css-row">
          <label for="css-edit-lineheight">line-height:</label>
          <input id="css-edit-lineheight" type="text" value="${this._esc(node.style.lineHeight || computed.lineHeight)}" />
        </div>
        <div class="diag-css-row">
          <label for="css-edit-transform">transform:</label>
          <input id="css-edit-transform" type="text" value="${this._esc(node.style.transform || computed.transform)}" />
        </div>
        ${
          isTransparentText
            ? '<button id="diag-reveal-color-btn" class="diag-quick-btn" type="button">✦ Alterar color para #22c55e (Revelar texto oculto)</button>'
            : ''
        }
      </div>

      <div class="diag-prop-group">
        <div class="diag-prop-title">Conteúdo de Texto</div>
        <div style="word-break:break-word; color:#e2e8f0;">${this._esc(directText.trim().slice(0, 260)) || '<span class="diag-empty">(vazio / invisível)</span>'}</div>
        ${
          zwDecoded
            ? `<div class="dom-comment" style="margin-top:6px; padding:6px;">[ZERO-WIDTH UNICODE DECODIFICADO]: ${this._esc(zwDecoded)}</div>`
            : ''
        }
      </div>
    `;

    const colorInput = this.nodeInspectorEl.querySelector('#css-edit-color');
    const bgInput = this.nodeInspectorEl.querySelector('#css-edit-bg');
    const opInput = this.nodeInspectorEl.querySelector('#css-edit-opacity');
    const lhInput = this.nodeInspectorEl.querySelector('#css-edit-lineheight');
    const tfInput = this.nodeInspectorEl.querySelector('#css-edit-transform');
    const revealBtn = this.nodeInspectorEl.querySelector('#diag-reveal-color-btn');

    colorInput?.addEventListener('input', () => {
      node.style.color = colorInput.value;
    });
    bgInput?.addEventListener('input', () => {
      node.style.backgroundColor = bgInput.value;
    });
    opInput?.addEventListener('input', () => {
      node.style.opacity = opInput.value;
    });
    lhInput?.addEventListener('input', () => {
      node.style.lineHeight = lhInput.value;
    });
    tfInput?.addEventListener('input', () => {
      node.style.transform = tfInput.value;
    });
    revealBtn?.addEventListener('click', () => {
      node.style.color = '#22c55e';
      node.style.backgroundColor = '#052e16';
      colorInput.value = '#22c55e';
      bgInput.value = '#052e16';
      audio.playSuccessChime();
      this.log(`CSS alterado em <${node.tagName.toLowerCase()}>: color = #22c55e`, 'success');
    });
  }

  _renderLocalStorage() {
    if (!this.lsListEl) return;
    this.lsListEl.innerHTML = '';

    if (localStorage.length === 0) {
      this.lsListEl.innerHTML = '<p class="diag-empty">localStorage vazio.</p>';
      return;
    }

    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      keys.push(localStorage.key(i));
    }
    keys.sort();

    for (const key of keys) {
      const val = localStorage.getItem(key) || '';
      const row = document.createElement('div');
      row.className = 'ls-row';
      row.innerHTML = `
        <span class="ls-key">${this._esc(key)}</span>
        <span class="ls-val">${this._esc(val)}</span>
        <div style="display:flex; gap:4px;">
          <button class="diag-action-btn edit-ls" type="button">Editar</button>
          <button class="diag-action-btn danger del-ls" type="button">✕</button>
        </div>
      `;

      row.querySelector('.edit-ls').addEventListener('click', () => {
        this.lsKeyInput.value = key;
        this.lsValInput.value = val;
        this.lsValInput.focus();
      });

      row.querySelector('.del-ls').addEventListener('click', () => {
        localStorage.removeItem(key);
        this._renderLocalStorage();
        this.log(`localStorage.removeItem("${key}")`, 'warn');
      });

      this.lsListEl.appendChild(row);
    }
  }

  _executeConsoleCommand(rawInput) {
    const cmd = rawInput.trim();
    if (!cmd && !hasZeroWidth(rawInput)) return;

    // Auto-detect Zero-Width Unicode characters pasted into console (Fase 06)
    if (hasZeroWidth(rawInput)) {
      const decoded = decodeZeroWidth(rawInput);
      this.log(`> [TEXTO COM CARACTERES ZERO-WIDTH COLADO]`, 'info');
      this.log(`DECODIFICAÇÃO UNICODE ZERO-WIDTH => ${decoded || '(não decodificável)'}`, 'success');
      audio.playSuccessChime();
      return;
    }

    this.log(`> ${cmd}`, 'info');
    const lower = cmd.toLowerCase();

    if (lower === 'help') {
      this.log('Comandos disponíveis: document.title | atob("BASE64") | localStorage | decode <texto> | clear', 'info');
      return;
    }
    if (lower === 'clear') {
      this.consoleOutputEl.innerHTML = '';
      return;
    }
    if (lower === 'document.title') {
      this.log(`"${document.title}"`, 'success');
      return;
    }
    const atobMatch = cmd.match(/^atob\(\s*['"`]?([A-Za-z0-9+/=]+)['"`]?\s*\)$/i) || cmd.match(/^base64\s+([A-Za-z0-9+/=]+)$/i);
    if (atobMatch) {
      try {
        const decoded = atob(atobMatch[1]);
        this.log(`BASE64 DECODIFICADO => "${decoded}"`, 'success');
        audio.playSuccessChime();
      } catch {
        this.log('Erro ao decodificar Base64: string inválida.', 'error');
      }
      return;
    }
    if (lower === 'localstorage') {
      const dump = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        dump[k] = localStorage.getItem(k);
      }
      this.log(JSON.stringify(dump, null, 2), 'info');
      return;
    }
    if (lower.startsWith('decode ')) {
      const payload = rawInput.slice(7);
      if (hasZeroWidth(payload)) {
        this.log(`DECODIFICADO => ${decodeZeroWidth(payload)}`, 'success');
      } else {
        this.log('Nenhum caractere Zero-Width Unicode detectado nesse texto.', 'warn');
      }
      return;
    }

    if (cmd.toLowerCase().startsWith('ir #')) {
      const hash = cmd.slice(3).trim();
      window.location.hash = hash;
      this.log(`Hash da URL alterado para ${hash}`, 'success');
      return;
    }

    if (cmd.toLowerCase() === 'head') {
      const metas = Array.from(document.head.querySelectorAll('meta'))
        .map((m) => `<meta ${Array.from(m.attributes).map((a) => `${a.name}="${a.value}"`).join(' ')}>`)
        .join('\n');
      this.log(`HEAD METAS:\n${metas}`, 'info');
      return;
    }

    if (cmd.toLowerCase().startsWith('remover ')) {
      const sel = cmd.slice(8).trim();
      const target = document.querySelector(sel);
      if (target) {
        target.remove();
        this.log(`Elemento "${sel}" removido do DOM.`, 'success');
      } else {
        this.log(`Elemento "${sel}" não encontrado.`, 'warn');
      }
      return;
    }

    if (cmd.toLowerCase().startsWith('habilitar ')) {
      const sel = cmd.slice(10).trim();
      const el = document.querySelector(sel);
      if (el) {
        el.removeAttribute('disabled');
        this.log(`Atributo "disabled" removido de "${sel}".`, 'success');
      } else {
        this.log(`Elemento "${sel}" não encontrado.`, 'warn');
      }
      return;
    }

    if (cmd.toLowerCase() === 'reiniciarbarramento()' || cmd.toLowerCase() === 'window.reiniciarbarramento()') {
      if (typeof window.reiniciarBarramento === 'function') {
        const res = window.reiniciarBarramento();
        this.log(`<= ${res}`, 'success');
      } else {
        this.log('window.reiniciarBarramento() não está disponível nesta fase.', 'warn');
      }
      return;
    }

    this.log(`Comando "${cmd}" não reconhecido. Digite "help" para ver utilitários de diagnóstico.`, 'warn');
  }

  _bindEvents() {
    this.toggleBtn?.addEventListener('click', () => this.toggle());
    this.closeBtn?.addEventListener('click', () => this.toggle(false));
    this.refreshBtn?.addEventListener('click', () => {
      audio.playKeyClick(120);
      this.refresh();
    });

    this.scopeSelect?.addEventListener('change', () => {
      this.selectedNode = null;
      this._renderDomTree();
    });

    // Tab switching
    this.drawer?.querySelectorAll('[data-diag-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        const tab = tabBtn.getAttribute('data-diag-tab');
        this.drawer.querySelectorAll('[data-diag-tab]').forEach(b => b.classList.toggle('active', b === tabBtn));
        this.drawer.querySelectorAll('.diag-pane').forEach(p => p.classList.remove('active'));
        document.getElementById(`diag-pane-${tab}`)?.classList.add('active');
        if (tab === 'storage') this._renderLocalStorage();
        if (tab === 'inspector') this._renderDomTree();
      });
    });

    // Click node in DOM tree
    this.domTreeEl?.addEventListener('click', (e) => {
      const row = e.target.closest('.dom-node-row');
      if (!row) return;
      const idx = Number(row.dataset.nodeIdx);
      const node = this.nodeRegistry[idx];
      if (!node) return;
      this.domTreeEl.querySelectorAll('.dom-node-row.selected').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
      this._inspectNode(node);
    });

    // LocalStorage Save
    this.lsAddBtn?.addEventListener('click', () => {
      const k = this.lsKeyInput.value.trim();
      if (!k) return;
      localStorage.setItem(k, this.lsValInput.value);
      this._renderLocalStorage();
      this.log(`localStorage.setItem("${k}", "${this.lsValInput.value}")`, 'success');
      this.lsKeyInput.value = '';
      this.lsValInput.value = '';
    });

    // Console submit & paste detection
    this.consoleForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = this.consoleInput.value;
      this.consoleInput.value = '';
      this._executeConsoleCommand(val);
    });

    this.consoleInput?.addEventListener('paste', (e) => {
      const pasted = e.clipboardData?.getData('text') || '';
      if (hasZeroWidth(pasted)) {
        e.preventDefault();
        const decoded = decodeZeroWidth(pasted);
        this.log('[CLIPBOARD] Caracteres Zero-Width Unicode interceptados!', 'warn');
        this.log(`DECODIFICAÇÃO AUTOMÁTICA => ${decoded}`, 'success');
        audio.playSuccessChime();
      }
    });
  }

  _esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}

