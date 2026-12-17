/**
 * VANCE PROTOCOL — VanceOS v4.2 Window Manager & Shell
 * Janelas arrastáveis, redimensionáveis, minimizáveis, maximizáveis, z-index/foco,
 * Menu Iniciar [❖] VANCE, Barra de Tarefas, Menu de Contexto e Bandeja do Sistema.
 */

import { audio } from '../audio.js';

export class WindowManager {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.windows = new Map(); // id -> { id, el, contentEl, title, icon, minimized, maximized, prevRect }
    this.zCounter = 100;
    this.focusedId = null;
    this.networkOnline = true;
    this.telemetry = { o2: 34, o2Tag: 'BAIXO', doors: 'SELADAS', psi: 75, clock: '03:33' };
    this.appLaunchers = new Map();

    // DOM refs
    this.layerEl = document.getElementById('windows-layer');
    this.taskbarWindowsEl = document.getElementById('taskbar-windows');
    this.startBtn = document.getElementById('start-btn');
    this.startMenu = document.getElementById('start-menu');
    this.contextMenu = document.getElementById('context-menu');
    this.desktopEl = document.getElementById('vance-desktop');

    this.trayPurge = document.getElementById('tray-purge');
    this.trayO2 = document.getElementById('tray-o2');
    this.trayDoors = document.getElementById('tray-doors');
    this.trayNetBtn = document.getElementById('tray-net-btn');
    this.trayAudioBtn = document.getElementById('tray-audio-btn');
    this.trayThemeBtn = document.getElementById('tray-theme-btn');
    this.trayClock = document.getElementById('tray-clock');
    this.systemTrayEl = document.querySelector('.system-tray');
    this.survivalHudEl = document.getElementById('survival-hud');
    this.survivalHudLabel = document.getElementById('survival-hud-label');
    this.survivalHudClock = document.getElementById('survival-hud-clock');
    this.survivalHudMetric = document.getElementById('survival-hud-metric');
    this.survivalHudBarFill = document.getElementById('survival-hud-bar-fill');
    this.survivalManaged = false;

    this._bindShellEvents();
  }

  registerApp(appId, launcherFn) {
    this.appLaunchers.set(appId, launcherFn);
  }

  launchApp(appId, options = {}) {
    audio.init();
    audio.playKeyClick(120);
    const existing = this.windows.get(appId);
    if (existing && !options.recreate) {
      if (existing.minimized) this.restoreWindow(appId);
      this.focusWindow(appId);
      if (typeof options.onExisting === 'function') {
        options.onExisting(existing);
      }
      this.callbacks.onAppOpened?.(appId, options);
      return existing;
    }
    const launcher = this.appLaunchers.get(appId);
    if (launcher) {
      const win = launcher(options);
      this.callbacks.onAppOpened?.(appId, options);
      if (window.innerWidth <= 768) {
        this.callbacks.onMobileAppLaunched?.(appId);
      }
      return win;
    }
    return null;
  }

  createWindow({
    id,
    title = 'Aplicativo VanceOS',
    icon = '▣',
    width = 640,
    height = 440,
    x = null,
    y = null,
    content = '',
    onClose = null,
  }) {
    if (this.windows.has(id)) {
      this.closeWindow(id, true);
    }

    const offset = (this.windows.size % 6) * 28;
    const vw = window.innerWidth;
    const vh = window.innerHeight - 44;

    const finalW = Math.min(width, vw - 24);
    const finalH = Math.min(height, vh - 24);
    const finalX = x !== null ? x : Math.max(108, Math.min(118 + offset, vw - finalW - 20));
    const finalY = y !== null ? y : Math.max(18, Math.min(24 + offset, vh - finalH - 20));

    const winEl = document.createElement('section');
    winEl.className = 'os-window';
    winEl.dataset.winId = id;
    winEl.style.width = `${finalW}px`;
    winEl.style.height = `${finalH}px`;
    winEl.style.left = `${finalX}px`;
    winEl.style.top = `${finalY}px`;
    winEl.setAttribute('role', 'dialog');
    winEl.setAttribute('aria-label', title);

    winEl.innerHTML = `
      <header class="win-titlebar">
        <div class="win-title-group">
          <span class="win-icon">${icon}</span>
          <span class="win-title">${title}</span>
        </div>
        <div class="win-controls">
          <button class="win-ctrl-btn min" type="button" title="Minimizar">_</button>
          <button class="win-ctrl-btn max" type="button" title="Maximizar / Restaurar">□</button>
          <button class="win-ctrl-btn close" type="button" title="Fechar">✕</button>
        </div>
      </header>
      <div class="win-content"></div>
      <div class="win-resize-handle" title="Redimensionar"></div>
    `;

    const contentEl = winEl.querySelector('.win-content');
    if (typeof content === 'string') {
      contentEl.innerHTML = content;
    } else if (content instanceof Node) {
      contentEl.appendChild(content);
    }

    const record = {
      id,
      el: winEl,
      contentEl,
      title,
      icon,
      minimized: false,
      maximized: false,
      prevRect: null,
      onClose,
    };

    // Focus on pointerdown
    winEl.addEventListener('mousedown', () => this.focusWindow(id));

    // Titlebar drag & double-click maximize
    const titlebar = winEl.querySelector('.win-titlebar');
    this._enableDrag(record, titlebar);
    titlebar.addEventListener('dblclick', (e) => {
      if (e.target.closest('.win-controls')) return;
      this.toggleMaximize(id);
    });

    // Window buttons
    winEl.querySelector('.win-ctrl-btn.min').addEventListener('click', (e) => {
      e.stopPropagation();
      this.minimizeWindow(id);
    });
    winEl.querySelector('.win-ctrl-btn.max').addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleMaximize(id);
    });
    winEl.querySelector('.win-ctrl-btn.close').addEventListener('click', (e) => {
      e.stopPropagation();
      this.closeWindow(id);
    });

    // Resize handle
    const resizeHandle = winEl.querySelector('.win-resize-handle');
    this._enableResize(record, resizeHandle);

    this.layerEl.appendChild(winEl);
    this.windows.set(id, record);
    this.focusWindow(id);
    this._renderTaskbarWindows();

    this.callbacks.onWindowsChanged?.();
    return record;
  }

  getWindow(id) {
    return this.windows.get(id) || null;
  }

  getFocusedWindow() {
    if (this.focusedId && this.windows.has(this.focusedId)) {
      return this.windows.get(this.focusedId);
    }
    const list = [...this.windows.values()].filter(w => !w.minimized);
    return list[list.length - 1] || null;
  }

  getAllWindows() {
    return [...this.windows.values()];
  }

  focusWindow(id) {
    const win = this.windows.get(id);
    if (!win) return;
    this.zCounter += 1;
    win.el.style.zIndex = String(this.zCounter);

    for (const item of this.windows.values()) {
      item.el.classList.toggle('focused', item.id === id);
    }
    this.focusedId = id;
    this._renderTaskbarWindows();
    this.callbacks.onWindowFocus?.(win);
  }

  minimizeWindow(id) {
    const win = this.windows.get(id);
    if (!win) return;
    win.minimized = true;
    win.el.classList.add('minimized');
    win.el.classList.remove('focused');
    if (this.focusedId === id) {
      this.focusedId = null;
    }
    this._renderTaskbarWindows();
  }

  restoreWindow(id) {
    const win = this.windows.get(id);
    if (!win) return;
    win.minimized = false;
    win.el.classList.remove('minimized');
    this.focusWindow(id);
  }

  toggleMaximize(id) {
    const win = this.windows.get(id);
    if (!win) return;
    if (!win.maximized) {
      win.prevRect = {
        left: win.el.style.left,
        top: win.el.style.top,
        width: win.el.style.width,
        height: win.el.style.height,
      };
      win.maximized = true;
      win.el.classList.add('maximized');
    } else {
      win.maximized = false;
      win.el.classList.remove('maximized');
      if (win.prevRect) {
        win.el.style.left = win.prevRect.left;
        win.el.style.top = win.prevRect.top;
        win.el.style.width = win.prevRect.width;
        win.el.style.height = win.prevRect.height;
      }
    }
    this.focusWindow(id);
  }

  closeWindow(id, silent = false) {
    const win = this.windows.get(id);
    if (!win) return;
    if (!silent && typeof win.onClose === 'function') {
      win.onClose(win);
    }
    win.el.remove();
    this.windows.delete(id);
    if (this.focusedId === id) {
      this.focusedId = null;
    }
    this._renderTaskbarWindows();
    this.callbacks.onWindowsChanged?.();
  }

  tileWindows() {
    const open = [...this.windows.values()].filter(w => !w.minimized);
    open.forEach((win, i) => {
      if (win.maximized) this.toggleMaximize(win.id);
      win.el.style.left = `${112 + i * 32}px`;
      win.el.style.top = `${22 + i * 28}px`;
      this.focusWindow(win.id);
    });
  }

  updateTelemetry({ o2, o2Tag, doors, psi, clock }) {
    if (o2 !== undefined && !this.survivalManaged) {
      this.telemetry.o2 = o2;
      const tag = o2Tag || (o2 >= 75 ? 'NORMAL' : o2 >= 40 ? 'ESTÁVEL' : 'BAIXO');
      this.telemetry.o2Tag = tag;
      if (this.trayO2) {
        this.trayO2.textContent = `O2: ${o2}% [${tag}]`;
        this.trayO2.classList.toggle('danger', o2 < 45);
        this.trayO2.classList.toggle('net-on', o2 >= 75);
      }
    }
    if (doors !== undefined) {
      this.telemetry.doors = doors;
      if (this.trayDoors) {
        this.trayDoors.textContent = `PORTAS: ${doors}`;
        const unlocked = doors !== 'SELADAS';
        this.trayDoors.classList.toggle('danger', !unlocked);
        this.trayDoors.classList.toggle('net-on', unlocked);
      }
    }
    if (psi !== undefined) {
      this.telemetry.psi = psi;
    }
    if (clock !== undefined) {
      this.telemetry.clock = clock;
      if (this.trayClock) this.trayClock.textContent = clock;
    }
  }

  /**
   * Atualiza o indicador diegético do Sistema Duplo de Sobrevivência na bandeja inferior
   */
  updateSurvivalTelemetry({ mode, secondsRemaining, o2PctStr }) {
    this.survivalManaged = true;
    const sec = Math.max(0, Math.floor(secondsRemaining || 0));
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');

    if (mode === 'oxygen') {
      if (this.trayPurge) {
        this.trayPurge.classList.add('hidden');
      }
      if (this.trayO2) {
        const pctNum = parseFloat(o2PctStr);
        this.telemetry.o2 = pctNum;
        this.trayO2.textContent = `O2: ${o2PctStr}% [${mm}:${ss}]`;
        this.trayO2.classList.remove('net-on', 'amber-pulse', 'critical-pulse', 'danger');
        if (pctNum < 10.0) {
          this.trayO2.classList.add('danger', 'critical-pulse');
        } else if (pctNum < 20.0) {
          this.trayO2.classList.add('amber-pulse');
        } else {
          this.trayO2.classList.add('danger');
        }
      }
      if (this.survivalHudEl) {
        const pctNum = parseFloat(o2PctStr);
        this.survivalHudEl.classList.remove('mode-purge', 'mode-stable', 'state-amber', 'state-critical', 'hidden');
        if (pctNum < 10.0) this.survivalHudEl.classList.add('state-critical');
        else if (pctNum < 20.0) this.survivalHudEl.classList.add('state-amber');
        if (this.survivalHudLabel) this.survivalHudLabel.textContent = 'SUPORTE DE VIDA // O₂';
        if (this.survivalHudClock) this.survivalHudClock.textContent = `${mm}:${ss}`;
        if (this.survivalHudMetric) this.survivalHudMetric.textContent = `${o2PctStr}% O₂`;
        if (this.survivalHudBarFill) {
          const barPct = Math.max(0, Math.min(100, (sec / 5400) * 100));
          this.survivalHudBarFill.style.width = `${barPct.toFixed(1)}%`;
        }
      }
    } else if (mode === 'purge') {
      if (this.trayO2) {
        this.telemetry.o2 = 21.0;
        this.trayO2.textContent = 'O2: 21.0% [ESTÁVEL]';
        this.trayO2.classList.remove('danger', 'amber-pulse', 'critical-pulse');
        this.trayO2.classList.add('net-on');
      }
      if (this.trayPurge) {
        this.trayPurge.classList.remove('hidden');
        this.trayPurge.textContent = `PURGA TÉRMICA: ${mm}:${ss}`;
        this.trayPurge.classList.toggle('purge-urgent', sec <= 60);
      }
      if (this.survivalHudEl) {
        this.survivalHudEl.classList.remove('mode-stable', 'state-amber', 'hidden');
        this.survivalHudEl.classList.add('mode-purge');
        this.survivalHudEl.classList.toggle('state-critical', sec <= 60);
        if (this.survivalHudLabel) this.survivalHudLabel.textContent = '⚠ PURGA TÉRMICA // S-04';
        if (this.survivalHudClock) this.survivalHudClock.textContent = `${mm}:${ss}`;
        if (this.survivalHudMetric) this.survivalHudMetric.textContent = 'O₂ 21.0% ESTÁVEL';
        if (this.survivalHudBarFill) {
          const barPct = Math.max(0, Math.min(100, (sec / 600) * 100));
          this.survivalHudBarFill.style.width = `${barPct.toFixed(1)}%`;
        }
      }
    } else {
      // Estabilizado / concluído
      if (this.trayPurge) {
        this.trayPurge.classList.add('hidden');
      }
      if (this.trayO2) {
        this.telemetry.o2 = 21.0;
        this.trayO2.textContent = 'O2: 21.0% [ESTÁVEL]';
        this.trayO2.classList.remove('danger', 'amber-pulse', 'critical-pulse');
        this.trayO2.classList.add('net-on');
      }
      if (this.survivalHudEl) {
        this.survivalHudEl.classList.remove('mode-purge', 'state-amber', 'state-critical');
        this.survivalHudEl.classList.add('mode-stable');
        if (mode === 'completed') {
          this.survivalHudEl.classList.add('hidden');
        } else {
          this.survivalHudEl.classList.remove('hidden');
          if (this.survivalHudLabel) this.survivalHudLabel.textContent = 'SUPORTE DE VIDA // ESTÁVEL';
          if (this.survivalHudClock) this.survivalHudClock.textContent = '21.0%';
          if (this.survivalHudMetric) this.survivalHudMetric.textContent = 'NORMAL';
          if (this.survivalHudBarFill) this.survivalHudBarFill.style.width = '100%';
        }
      }
    }
  }

  /**
   * Dispara flash visual na barra de telemetria ('danger' ou 'bonus') + toast opcional
   */
  flashTelemetry(kind = 'danger', toastText = null) {
    const cls = kind === 'bonus' ? 'telemetry-flash-bonus' : 'telemetry-flash-danger';
    const targets = [this.systemTrayEl, this.trayO2, this.trayPurge, this.survivalHudEl].filter(Boolean);
    targets.forEach((el) => {
      el.classList.remove('telemetry-flash-danger', 'telemetry-flash-bonus');
      void el.offsetWidth;
      el.classList.add(cls);
    });
    setTimeout(() => {
      targets.forEach((el) => el.classList.remove(cls));
    }, 950);

    if (toastText) {
      const existing = document.getElementById('telemetry-toast');
      if (existing) existing.remove();
      const toast = document.createElement('div');
      toast.id = 'telemetry-toast';
      toast.className = `telemetry-toast ${kind}`;
      toast.textContent = toastText;
      document.body.appendChild(toast);
      setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 350);
      }, 4200);
    }
  }

  /**
   * Bloqueia ou desbloqueia todas as janelas e ícones do VanceOS (Game Over)
   */
  lockAllWindows(locked = true) {
    this.closeMenus();
    this.desktopEl?.classList.toggle('os-locked', locked);
  }

  setNetwork(online) {
    this.networkOnline = Boolean(online);
    if (this.trayNetBtn) {
      this.trayNetBtn.textContent = this.networkOnline ? 'REDE: ATIVA' : 'REDE: OFFLINE';
      this.trayNetBtn.classList.toggle('net-on', this.networkOnline);
      this.trayNetBtn.classList.toggle('net-off', !this.networkOnline);
    }
    this.callbacks.onNetworkChange?.(this.networkOnline);
  }

  toggleTheme() {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem('vanceos_theme', next);
    this.callbacks.onThemeChange?.(next);
    return next;
  }

  applySavedTheme() {
    const saved = localStorage.getItem('vanceos_theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  }

  _enableDrag(record, handleEl) {
    handleEl.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('.win-controls') || record.maximized) return;
      e.preventDefault();
      this.focusWindow(record.id);

      const startX = e.clientX;
      const startY = e.clientY;
      const origLeft = record.el.offsetLeft;
      const origTop = record.el.offsetTop;

      const onMove = (ev) => {
        const maxLeft = window.innerWidth - 90;
        const maxTop = window.innerHeight - 84;
        const nextLeft = Math.max(-record.el.offsetWidth + 120, Math.min(maxLeft, origLeft + (ev.clientX - startX)));
        const nextTop = Math.max(0, Math.min(maxTop, origTop + (ev.clientY - startY)));
        record.el.style.left = `${nextLeft}px`;
        record.el.style.top = `${nextTop}px`;
      };

      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  }

  _enableResize(record, handleEl) {
    handleEl.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || record.maximized) return;
      e.preventDefault();
      e.stopPropagation();
      this.focusWindow(record.id);

      const startX = e.clientX;
      const startY = e.clientY;
      const origW = record.el.offsetWidth;
      const origH = record.el.offsetHeight;

      const onMove = (ev) => {
        const nextW = Math.max(320, Math.min(window.innerWidth - record.el.offsetLeft - 8, origW + (ev.clientX - startX)));
        const nextH = Math.max(220, Math.min(window.innerHeight - 48 - record.el.offsetTop, origH + (ev.clientY - startY)));
        record.el.style.width = `${nextW}px`;
        record.el.style.height = `${nextH}px`;
      };

      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  }

  _renderTaskbarWindows() {
    if (!this.taskbarWindowsEl) return;
    this.taskbarWindowsEl.innerHTML = '';

    for (const win of this.windows.values()) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'taskbar-win-btn';
      if (win.id === this.focusedId && !win.minimized) btn.classList.add('active');
      if (win.minimized) btn.classList.add('minimized');
      btn.innerHTML = `<span>${win.icon}</span><span>${win.title}</span>`;
      btn.title = win.title;

      btn.addEventListener('click', () => {
        if (win.minimized) {
          this.restoreWindow(win.id);
        } else if (this.focusedId === win.id) {
          this.minimizeWindow(win.id);
        } else {
          this.focusWindow(win.id);
        }
      });

      this.taskbarWindowsEl.appendChild(btn);
    }
  }

  _bindShellEvents() {
    // Desktop icons (single click or double click — support single click for smooth mobile/desktop UX)
    document.querySelectorAll('[data-open-app]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const appId = btn.getAttribute('data-open-app');
        this.launchApp(appId);
        this.closeMenus();
      });
    });

    // Start menu toggle
    this.startBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = this.startMenu.classList.contains('hidden');
      this.closeMenus();
      if (willOpen) {
        this.startMenu.classList.remove('hidden');
        this.startBtn.classList.add('active');
        this.startBtn.setAttribute('aria-expanded', 'true');
      }
    });

    // Start menu utility items
    document.getElementById('start-toggle-theme')?.addEventListener('click', () => {
      this.toggleTheme();
      this.closeMenus();
    });

    document.getElementById('start-toggle-crt')?.addEventListener('click', () => {
      document.body.classList.toggle('crt-enabled');
      this.closeMenus();
    });

    document.getElementById('start-toggle-diag')?.addEventListener('click', () => {
      this.callbacks.onToggleDiagnostics?.();
      this.closeMenus();
    });

    document.getElementById('start-reset-game')?.addEventListener('click', () => {
      this.closeMenus();
      this.callbacks.onResetGame?.();
    });

    document.getElementById('start-report-bug')?.addEventListener('click', () => {
      this.closeMenus();
      this.callbacks.onReportBug?.();
    });

    document.getElementById('start-open-ranking')?.addEventListener('click', () => {
      this.closeMenus();
      this.callbacks.onOpenRanking?.();
    });

    document.getElementById('start-edit-nickname')?.addEventListener('click', () => {
      this.closeMenus();
      this.callbacks.onEditNickname?.();
    });

    document.getElementById('start-redeem-code')?.addEventListener('click', () => {
      this.closeMenus();
      this.callbacks.onOpenHintStore?.();
    });

    document.getElementById('taskbar-ranking-btn')?.addEventListener('click', () => {
      audio.playKeyClick(160);
      this.closeMenus();
      this.callbacks.onOpenRanking?.();
    });

    document.getElementById('taskbar-bug-btn')?.addEventListener('click', () => {
      audio.playKeyClick(140);
      this.closeMenus();
      this.callbacks.onReportBug?.();
    });

    document.getElementById('taskbar-amanda-btn')?.addEventListener('click', () => {
      audio.playKeyClick(120);
      this.closeMenus();
      this.callbacks.onToggleAmanda?.();
    });

    // System tray buttons
    this.trayNetBtn?.addEventListener('click', () => {
      audio.playKeyClick(-100);
      this.setNetwork(!this.networkOnline);
    });

    this.trayAudioBtn?.addEventListener('click', () => {
      const muted = audio.toggleMute();
      this.trayAudioBtn.textContent = muted ? '🔇' : '🔊';
    });

    this.trayThemeBtn?.addEventListener('click', () => {
      audio.playKeyClick(80);
      this.toggleTheme();
    });

    // Desktop right-click context menu
    this.desktopEl?.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.os-window, .amanda-terminal, .diagnostics-drawer, .taskbar, .start-menu')) {
        return;
      }
      e.preventDefault();
      this.closeMenus();
      const x = Math.min(e.clientX, window.innerWidth - 230);
      const y = Math.min(e.clientY, window.innerHeight - 210);
      this.contextMenu.style.left = `${x}px`;
      this.contextMenu.style.top = `${y}px`;
      this.contextMenu.classList.remove('hidden');
    });

    this.contextMenu?.addEventListener('click', (e) => {
      const item = e.target.closest('[data-ctx]');
      if (!item) return;
      const action = item.getAttribute('data-ctx');
      this.closeMenus();
      if (action === 'toggle-theme') this.toggleTheme();
      if (action === 'open-diag') this.callbacks.onToggleDiagnostics?.(true);
      if (action === 'open-amanda') this.callbacks.onFocusAmanda?.();
      if (action === 'tile-windows') this.tileWindows();
      if (action === 'refresh') {
        audio.playKeyClick(200);
        this.callbacks.onRefreshDesktop?.();
      }
    });

    // Click outside closes start menu & context menu
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#start-menu, #start-btn')) {
        this.startMenu?.classList.add('hidden');
        this.startBtn?.classList.remove('active');
        this.startBtn?.setAttribute('aria-expanded', 'false');
      }
      if (!e.target.closest('#context-menu')) {
        this.contextMenu?.classList.add('hidden');
      }
    });
  }

  closeMenus() {
    this.startMenu?.classList.add('hidden');
    this.startBtn?.classList.remove('active');
    this.startBtn?.setAttribute('aria-expanded', 'false');
    this.contextMenu?.classList.add('hidden');
  }
}

