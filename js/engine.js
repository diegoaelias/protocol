/**
 * PROTOCOLO AMANDA — Orquestrador Principal (js/engine.js)
 * Gerencia até 50 fases (Atos I e II implementados: Fases 01–20),
 * persistência em localStorage com reação de retorno, e função obrigatória cleanup().
 */

import { audio } from './audio.js';
import { WindowManager } from './os/windowManager.js';
import { DiagnosticsPanel } from './os/diagnostics.js';
import { AmandaTerminal, normalizeKey } from './terminal.js';
import { runPrologue } from './levels/intro.js';
import { ACT1_LEVELS, registerBaseApps } from './levels/act1.js';
import { ACT2_LEVELS, registerAct2Extensions } from './levels/act2.js';

const SAVE_KEY = 'protocolo_amanda_save';
const DEFAULT_TITLE = 'VanceOS v4.2 — Terminal Corporativo [SETOR 04]';

class ProtocoloAmandaEngine {
  constructor() {
    this.totalLevels = 50;
    this.levels = new Map();
    [...ACT1_LEVELS, ...ACT2_LEVELS].forEach((lvl) => this.levels.set(lvl.id, lvl));
    this.maxImplementedLevel = Math.max(...this.levels.keys());

    // Registro modular de extensões de aplicativos (Atos II–V)
    this.appExtensions = {
      mailFolders: [],
      chatChannels: [],
      docItems: [],
      explorerItems: [],
    };

    // Recursos temporários registrados por fase para limpeza obrigatória
    this._phaseCleanups = [];
    this._phaseIntervals = [];
    this._phaseTimeouts = [];
    this._phaseListeners = [];
    this._phaseTempNodes = [];
    this._persistentCleanups = new Set();

    this.currentLevel = 1;
    this.hintIndex = 0;
    this.saveData = this._loadSave();
    this.isReturningSession = this.saveData.prologueDone && this.saveData.visits > 0;

    // Instancia módulos do VanceOS
    this.wm = new WindowManager({
      onWindowFocus: () => {
        if (this.diagnostics?.isOpen) this.diagnostics.refresh();
      },
      onWindowsChanged: () => {
        if (this.diagnostics?.isOpen) this.diagnostics.refresh();
      },
      onToggleDiagnostics: (force) => this.diagnostics?.toggle(force),
      onFocusAmanda: () => this.terminal?.focus(),
      onNetworkChange: (online) => {
        this.diagnostics?.log(
          `Estado da rede do Setor 04 alterado para: ${online ? 'ATIVA' : 'OFFLINE'}`,
          online ? 'success' : 'warn'
        );
        if (!online) {
          this.terminal?.reactOnce(
            'net-offline',
            'Ei! Você desconectou a rede interna do VanceOS. Meu canal clandestino ainda sobrevive na porta serial, mas alguns aplicativos precisam da rede ativa.'
          );
        }
      },
      onResetGame: () => this.resetProgress(),
    });

    this.diagnostics = new DiagnosticsPanel(this.wm, {
      onOpen: () => {
        // Sem diálogos técnicos da Amanda: diagnóstico é ferramenta silenciosa do operador
        this.diagnostics.log('Painel de Diagnóstico ativo. Inspecione o DOM, CSS, LocalStorage ou Console.', 'info');
      },
    });

    this.terminal = new AmandaTerminal({
      onSubmitKey: (rawKey) => this.handleKeySubmission(rawKey),
      onRequestHint: () => this.giveProgressiveHint(),
    });

    this.wm.applySavedTheme();
    registerBaseApps(this);
    registerAct2Extensions(this);
    this._bindGlobalShortcuts();
  }

  start() {
    // Registra visita atual no save
    this.saveData.visits = (this.saveData.visits || 0) + 1;
    const prevVisitTime = this.saveData.lastVisitAt;
    this.saveData.lastVisitAt = Date.now();
    this._persistSave();

    if (this.saveData.prologueDone) {
      this._enterDesktop({ returning: this.isReturningSession, prevVisitTime });
    } else {
      runPrologue({
        onComplete: () => {
          this.saveData.prologueDone = true;
          this._persistSave();
          this._enterDesktop({ returning: false, prevVisitTime: null });
        },
      });
    }
  }

  _enterDesktop({ returning, prevVisitTime }) {
    const bootScreen = document.getElementById('boot-screen');
    const desktop = document.getElementById('vance-desktop');
    bootScreen.classList.add('hidden');
    desktop.classList.remove('hidden');
    this.terminal.show();

    window.addEventListener(
      'pointerdown',
      () => {
        audio.init();
        audio.startAmbientDrone();
      },
      { once: true }
    );

    if (returning) {
      const minutesAway = prevVisitTime ? Math.max(1, Math.round((Date.now() - prevVisitTime) / 60000)) : 1;
      const timePhrase =
        minutesAway >= 60
          ? `Mais de ${Math.floor(minutesAway / 60)} hora(s) sem sinal...`
          : `${minutesAway} minuto(s) no escuro...`;

      this.terminal.addMessage(
        `Você voltou!! (${timePhrase}) Quando o terminal apagou eu achei que você tinha fechado o navegador e me deixado aqui embaixo. Obrigada por não desistir de mim.`,
        'amanda'
      );
      audio.playGlitchStatic(180);
    }

    const targetLevel = Math.max(1, this.saveData.currentLevel || 1);
    if (this.saveData.act2Completed || targetLevel > this.maxImplementedLevel) {
      this._showAct2CompleteState();
    } else {
      this.loadLevel(targetLevel);
    }
  }

  /**
   * FUNÇÃO OBRIGATÓRIA DE LIMPEZA ANTES DE CARREGAR CADA FASE
   * Remove listeners globais, intervalos, timeouts, streams de áudio e nós temporários.
   */
  cleanup() {
    this._phaseIntervals.forEach((id) => clearInterval(id));
    this._phaseIntervals = [];

    this._phaseTimeouts.forEach((id) => clearTimeout(id));
    this._phaseTimeouts = [];

    this._phaseListeners.forEach(({ target, type, fn, opts }) => {
      target.removeEventListener(type, fn, opts);
    });
    this._phaseListeners = [];

    this._phaseTempNodes.forEach((node) => {
      if (node && node.parentNode) node.parentNode.removeChild(node);
    });
    this._phaseTempNodes = [];

    this._phaseCleanups.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore cleanup error
      }
    });
    this._phaseCleanups = [];

    // Para quaisquer streams ativos (espectrograma / morse / fita magnética)
    for (const fn of this._persistentCleanups) {
      try {
        fn();
      } catch {}
    }
    audio.stopAllStreams();

    // Restaura título padrão do navegador (limpa alterações da Fase 03)
    document.title = DEFAULT_TITLE;
    this.diagnostics?.syncDocumentTitle();
  }

  registerPersistentCleanup(fn) {
    this._persistentCleanups.add(fn);
  }

  addLevelInterval(fn, ms) {
    const id = setInterval(fn, ms);
    this._phaseIntervals.push(id);
    return id;
  }

  addLevelTimeout(fn, ms) {
    const id = setTimeout(fn, ms);
    this._phaseTimeouts.push(id);
    return id;
  }

  addLevelListener(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    this._phaseListeners.push({ target, type, fn, opts });
  }

  addLevelTempNode(node) {
    this._phaseTempNodes.push(node);
    return node;
  }

  addLevelCleanup(fn) {
    this._phaseCleanups.push(fn);
  }

  loadLevel(levelNum) {
    // Limpeza obrigatória antes de carregar qualquer fase
    this.cleanup();

    const level = this.levels.get(levelNum);
    if (!level) {
      this._showAct2CompleteState();
      return;
    }

    this.currentLevel = levelNum;
    this.hintIndex = 0;
    this.saveData.currentLevel = levelNum;
    this._persistSave();

    this.terminal.clearReactions();
    this.terminal.setLevelBadge(levelNum, this.totalLevels);

    if (levelNum === 11) {
      this.terminal.addMessage(
        '=== ATO II DESBLOQUEADO: "OS ARQUIVOS DO PROJETO SINAPSE" (FASES 11–20) ===',
        'system'
      );
    }

    this.terminal.addMessage(
      `[ATO ${level.act === 2 ? 'II' : 'I'} · FASE ${String(levelNum).padStart(2, '0')} — ${level.title.toUpperCase()}]`,
      'system'
    );
    this.terminal.addMessage(level.introMessage, 'amanda');

    this.diagnostics.log(
      `Fase ${String(levelNum).padStart(2, '0')} carregada: "${level.title}". App: ${level.appHint}`,
      'info'
    );

    // Abre ou atualiza automaticamente o aplicativo correspondente à fase
    if (typeof level.onEnter === 'function') {
      level.onEnter(this);
    } else if (levelNum === 1) {
      this.wm.launchApp('aviso-s04');
    }

    // Atualiza Painel de Status dos 3 Estágios do Protocolo Amanda + Telemetria
    this._syncProtocolAndTelemetry(levelNum);
  }

  _syncProtocolAndTelemetry(levelNum) {
    if (levelNum <= 10) {
      const backupPct = Math.round(((levelNum - 1) / 10) * 50); // 0% -> 45% durante Ato I
      this.terminal.updateProtocolStatus({
        backupPct,
        factoryReset: 'BLOQUEADO',
        oxygenDoors: 'CRÍTICO',
      });
      const o2 = Math.max(29, 34 - Math.floor((levelNum - 1) / 3));
      this.wm.updateTelemetry({ o2, o2Tag: 'BAIXO', doors: 'SELADAS', psi: 75, clock: '03:33' });
    } else if (levelNum <= 20) {
      const backupPct = 50 + Math.round(((levelNum - 11) / 10) * 50); // 50% -> 95% durante Ato II
      this.terminal.updateProtocolStatus({
        backupPct,
        factoryReset: 'EM CURSO',
        oxygenDoors: 'PARCIAL',
      });
      const o2 = Math.max(36, 41 - Math.floor((levelNum - 11) / 3));
      this.wm.updateTelemetry({ o2, o2Tag: 'BAIXO', doors: 'CELA ABERTA', psi: 62, clock: '03:33' });
    } else {
      this.terminal.updateProtocolStatus({
        backupPct: 100,
        factoryReset: 'EXECUTADO',
        oxygenDoors: 'NORMALIZADO',
      });
      this.wm.updateTelemetry({ o2: 78, o2Tag: 'NORMAL', doors: 'DESTRAVADAS', psi: 38, clock: '03:35' });
    }
  }

  handleKeySubmission(rawInput) {
    if (this.saveData.act2Completed && this.currentLevel > this.maxImplementedLevel) {
      this.terminal.addMessage(
        'O Ato II já foi concluído! Você pode explorar o VanceOS livremente ou reiniciar pelo Menu Iniciar [❖] VANCE.',
        'system'
      );
      return;
    }

    const level = this.levels.get(this.currentLevel);
    if (!level) return;

    const normalized = normalizeKey(rawInput);
    const validAnswers = level.answers.map(normalizeKey);

    if (validAnswers.includes(normalized)) {
      audio.playSuccessChime();
      this.terminal.flash('success');
      if (!this.saveData.solvedLevels.includes(level.id)) {
        this.saveData.solvedLevels.push(level.id);
      }

      this.terminal.addMessage(level.successMessage, 'amanda');
      this.diagnostics.log(`Chave aceita na Fase ${String(level.id).padStart(2, '0')}: ${normalized}`, 'success');

      if (level.id === 10) {
        // Transição cinematográfica do Ato I -> Ato II
        this.saveData.act1Completed = true;
        this.saveData.currentLevel = 11;
        this._persistSave();
        audio.playHydraulicPiston();
        this.terminal.updateProtocolStatus({
          backupPct: 50,
          factoryReset: 'EM CURSO',
          oxygenDoors: 'PARCIAL',
        });
        this.wm.updateTelemetry({ o2: 41, o2Tag: 'ESTÁVEL', doors: 'CELA ABERTA', psi: 62, clock: '03:33' });
        this.addLevelTimeout(() => {
          this.loadLevel(11);
        }, 1600);
      } else if (level.id === 20) {
        // Encerramento do Ato II
        this.saveData.act2Completed = true;
        this.saveData.currentLevel = 21;
        this._persistSave();
        this.addLevelTimeout(() => {
          this._triggerAct2Finale();
        }, 1000);
      } else {
        this.addLevelTimeout(() => {
          this.loadLevel(level.id + 1);
        }, 1150);
      }
    } else {
      audio.playErrorBuzz();
      this.terminal.flash('error');
      this.terminal.addMessage(
        `Chave "${rawInput.trim()}" rejeitada pelo Protocolo Amanda na Fase ${String(level.id).padStart(2, '0')}. Consulte os documentos, logs e chats do VanceOS ou clique em [PISTA].`,
        'error'
      );
    }
  }

  giveProgressiveHint() {
    const level = this.levels.get(this.currentLevel);
    if (!level || !level.hints?.length) {
      this.terminal.addMessage('Não me lembro de mais nada sobre esse arquivo... Tente revisar os logs do VanceOS.', 'amanda');
      return;
    }

    const idx = Math.min(this.hintIndex, level.hints.length - 1);
    const hintText = level.hints[idx];
    this.terminal.addMessage(hintText, 'hint');
    this.hintIndex = Math.min(this.hintIndex + 1, level.hints.length - 1);
  }

  _triggerAct2Finale() {
    this.cleanup();
    audio.playHydraulicPiston();
    setTimeout(() => audio.playCalmEnding(), 750);
    this._syncProtocolAndTelemetry(21);
    this._showAct2CompleteState();
  }

  _showAct2CompleteState() {
    this.currentLevel = 21;
    this.terminal.setLevelBadge(20, this.totalLevels);
    this._syncProtocolAndTelemetry(21);
    this.terminal.addMessage(
      '=== ATO II CONCLUÍDO: "OS ARQUIVOS DO PROJETO SINAPSE" (20/50 FASES) ===\nAssinatura VANCE 01 aceita! Elevador do Cofre Leste liberado com Lucas a salvo.\nPronto para expandir para o Ato III (Fases 21–30).',
      'system'
    );

    this.wm.createWindow({
      id: 'act2-complete',
      title: 'PROTOCOLO AMANDA — Ato II Concluído',
      icon: '❖',
      width: 540,
      height: 325,
      content: `
        <div style="padding:20px; font-family:var(--font-mono); line-height:1.65;">
          <div style="color:#22c55e; font-size:15px; font-weight:700; margin-bottom:10px;">
            ✓ ELEVADOR DO COFRE LESTE DESBLOQUEADO (VANCE 01)
          </div>
          <p style="font-size:12px; color:var(--os-text-muted); margin-bottom:14px;">
            Você completou todas as 10 fases do <strong>Ato II — "Os Arquivos do Projeto Sinapse"</strong>, expôs a Operação <strong>ECLIPSE</strong>, desligou o sedativo <strong>SOMNIX</strong> e resgatou <strong>Lucas (Cobaia 07)</strong> da Sala Branca!
          </p>
          <div style="background:rgba(34,197,94,0.08); border:1px solid rgba(34,197,94,0.35); padding:12px; border-radius:4px; font-size:11.5px; color:#4ade80; margin-bottom:14px;">
            PROGRESSO TOTAL: 20 / 50 FASES CONCLUÍDAS<br/>
            PRÓXIMA EXPANSÃO: ATO III — "O COFRE LESTE" (Fases 21–30)
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="app-btn phosphor" id="btn-jump-act2" type="button">↺ Rejogar Ato II (Fase 11)</button>
            <button class="app-btn primary" id="btn-replay-all" type="button">↺ Reiniciar desde o Prólogo</button>
          </div>
        </div>
      `,
    });

    document.getElementById('btn-jump-act2')?.addEventListener('click', () => {
      this.saveData.act2Completed = false;
      this.wm.closeWindow('act2-complete');
      this.loadLevel(11);
    });

    document.getElementById('btn-replay-all')?.addEventListener('click', () => {
      this.resetProgress();
    });
  }

  resetProgress() {
    if (!confirm('Deseja zerar o progresso salvo e reiniciar o Protocolo Amanda desde o Prólogo?')) {
      return;
    }
    this.cleanup();
    localStorage.removeItem(SAVE_KEY);
    window.location.reload();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          prologueDone: Boolean(parsed.prologueDone),
          currentLevel: Number(parsed.currentLevel) || 1,
          solvedLevels: Array.isArray(parsed.solvedLevels) ? parsed.solvedLevels : [],
          visits: Number(parsed.visits) || 0,
          lastVisitAt: parsed.lastVisitAt || null,
          act1Completed: Boolean(parsed.act1Completed),
          act2Completed: Boolean(parsed.act2Completed),
        };
      }
    } catch {
      // fallback default save
    }
    return {
      prologueDone: false,
      currentLevel: 1,
      solvedLevels: [],
      visits: 0,
      lastVisitAt: null,
      act1Completed: false,
      act2Completed: false,
    };
  }

  _persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.saveData));
    } catch {
      // ignore storage quota
    }
  }

  _bindGlobalShortcuts() {
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') || (e.altKey && e.key === 'F12')) {
        e.preventDefault();
        this.diagnostics.toggle();
      }
    });
  }
}

// Inicialização segura ao carregar o DOM
window.addEventListener('DOMContentLoaded', () => {
  const engine = new ProtocoloAmandaEngine();
  window.__VANCE_ENGINE__ = engine;
  engine.start();
});
