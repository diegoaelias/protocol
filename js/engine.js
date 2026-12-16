/**
 * VANCE PROTOCOL — Orquestrador Principal (js/engine.js)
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
import { ACT3_LEVELS, registerAct3Extensions } from './levels/act3.js';
import { ACT4_LEVELS, registerAct4Extensions } from './levels/act4.js';
import { ACT5_LEVELS, registerAct5Extensions } from './levels/act5.js';
import { registerDistractorNoise } from './levels/distractors.js';
import {
  isAuthReady,
  onOperatorAuthChange,
  loginWithGoogle,
  logoutOperator,
  initRemoteSession,
  markRemotePrologueDone,
  validateKeyOnServer,
  resetRemoteProgress,
} from './firebaseClient.js';

const SAVE_KEY = 'protocolo_amanda_save';
const DEFAULT_TITLE = 'VanceOS v4.2 — Terminal Corporativo [SETOR 04]';

class ProtocoloAmandaEngine {
  constructor() {
    this.totalLevels = 50;
    this.levels = new Map();
    [...ACT1_LEVELS, ...ACT2_LEVELS, ...ACT3_LEVELS, ...ACT4_LEVELS, ...ACT5_LEVELS].forEach((lvl) =>
      this.levels.set(lvl.id, lvl)
    );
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
    registerDistractorNoise(this);
    registerAct2Extensions(this);
    registerAct3Extensions(this);
    registerAct4Extensions(this);
    registerAct5Extensions(this);
    this._bindGlobalShortcuts();
  }

  start() {
    const authGate = document.getElementById('auth-gate');
    const btnGoogle = document.getElementById('btn-google-login');
    const authStatus = document.getElementById('auth-gate-status');
    const bootScreen = document.getElementById('boot-screen');

    if (!isAuthReady()) {
      if (authStatus) {
        authStatus.style.color = '#fbbf24';
        authStatus.innerHTML =
          '⚠ Firebase ainda não configurado. Preencha <code>js/firebaseConfig.js</code> seguindo o guia <code>FIREBASE_SETUP.md</code> e recarregue.';
      }
      if (btnGoogle) btnGoogle.disabled = true;
      return;
    }

    let sessionBooted = false;

    const bootAuthenticatedUser = async (user) => {
      if (sessionBooted) return;
      sessionBooted = true;
      this.operatorUser = user;

      if (authStatus) {
        authStatus.style.color = '#4ade80';
        authStatus.textContent = `Operador autenticado (${user.displayName || user.email}). Sincronizando progresso na nuvem...`;
      }

      try {
        const remote = await initRemoteSession();
        this.saveData = {
          prologueDone: Boolean(remote.prologueDone),
          currentLevel: Number(remote.currentLevel) || 1,
          solvedLevels: Array.isArray(remote.solvedLevels) ? remote.solvedLevels : [],
          visits: Number(remote.visits) || 1,
          startedAt: remote.startedAt || Date.now(),
          lastVisitAt: remote.lastVisitAt || Date.now(),
          attempts: Number(remote.attempts) || 0,
          act5Completed: Boolean(remote.act5Completed),
        };

        if (authGate) authGate.classList.add('hidden');

        if (this.saveData.prologueDone) {
          this._enterDesktop({
            returning: Boolean(remote.returning),
            prevVisitTime: remote.prevVisitTime || null,
          });
        } else {
          if (bootScreen) bootScreen.classList.remove('hidden');
          runPrologue({
            onComplete: async () => {
              this.saveData.prologueDone = true;
              try {
                await markRemotePrologueDone();
              } catch {}
              this._enterDesktop({ returning: false, prevVisitTime: null });
            },
          });
        }
      } catch (err) {
        sessionBooted = false;
        if (authStatus) {
          authStatus.style.color = '#f87171';
          authStatus.textContent = `Erro ao sincronizar sessão: ${err.message || err}`;
        }
      }
    };

    if (btnGoogle) {
      btnGoogle.addEventListener('click', async () => {
        btnGoogle.disabled = true;
        if (authStatus) {
          authStatus.style.color = '#94a3b8';
          authStatus.textContent = 'Abrindo autenticação segura do Google...';
        }
        try {
          const user = await loginWithGoogle();
          await bootAuthenticatedUser(user);
        } catch (err) {
          btnGoogle.disabled = false;
          if (authStatus) {
            authStatus.style.color = '#f87171';
            authStatus.textContent = `Falha no login Google: ${err.message || err}`;
          }
        }
      });
    }

    onOperatorAuthChange((user) => {
      if (user) {
        bootAuthenticatedUser(user);
      } else {
        if (authGate) authGate.classList.remove('hidden');
        if (btnGoogle) btnGoogle.disabled = false;
      }
    });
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

    if (!this.saveData.startedAt) {
      this.saveData.startedAt = Date.now();
    }
    this.saveData.attempts = this.saveData.attempts || 0;
    const targetLevel = Math.max(1, this.saveData.currentLevel || 1);
    if (this.saveData.act5Completed || targetLevel > this.maxImplementedLevel) {
      this._showGameFinaleState();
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
        '=== ATO II DESBLOQUEADO: "COLETANDO AS PROVAS DO BACKUP" (FASES 11–20) ===',
        'system'
      );
    } else if (levelNum === 21) {
      this.terminal.addMessage(
        '=== ATO III DESBLOQUEADO: "O CERCO E A SABOTAGEM" (FASES 21–30) ===',
        'system'
      );
    } else if (levelNum === 31) {
      this.terminal.addMessage(
        '=== ATO IV DESBLOQUEADO: "O RESET DE FÁBRICA" (FASES 31–40) ===',
        'system'
      );
    } else if (levelNum === 41) {
      this.terminal.addMessage(
        '=== ATO V DESBLOQUEADO: "OXIGÊNIO E LIBERDADE" (FASES 41–50) ===',
        'system'
      );
    }

    const actRoman =
      level.act === 5 ? 'V' : level.act === 4 ? 'IV' : level.act === 3 ? 'III' : level.act === 2 ? 'II' : 'I';
    this.terminal.addMessage(
      `[ATO ${actRoman} · FASE ${String(levelNum).padStart(2, '0')} — ${level.title.toUpperCase()}]`,
      'system'
    );
    this.terminal.addMessage(level.introMessage, 'amanda');

    this.diagnostics.log(
      `Fase ${String(levelNum).padStart(2, '0')} iniciada: "${level.title}". Explore os aplicativos e registros do VanceOS.`,
      'info'
    );

    // Modo Hardcore Investigation: NÃO abre automaticamente o app/arquivo da pista.
    // Executa apenas efeitos de ambiente (ex: telemetria, <meta>, overlays de bloqueio) sem abrir o app da resposta.
    if (typeof level.onEnter === 'function') {
      level.onEnter(this);
    }

    // Bloqueia o botão [PISTA] pelos primeiros 3 minutos (180s) de cada fase
    const HINT_LOCK_MS = 180000;
    this.hintUnlockAt = Date.now() + HINT_LOCK_MS;
    const syncHintTimer = () => {
      const remSec = Math.max(0, Math.ceil((this.hintUnlockAt - Date.now()) / 1000));
      this.terminal.setHintCooldown(remSec);
    };
    syncHintTimer();
    this.addLevelInterval(syncHintTimer, 1000);

    // Atualiza Painel de Status dos 3 Estágios do Vance Protocol + Telemetria
    this._syncProtocolAndTelemetry(levelNum);
  }

  _syncProtocolAndTelemetry(levelNum) {
    if (levelNum <= 10) {
      const backupPct = Math.round(((levelNum - 1) / 10) * 20); // 0% -> 18% durante Ato I (20% ao concluir Fase 10)
      this.terminal.updateProtocolStatus({
        backupPct,
        factoryReset: 'BLOQUEADO',
        oxygenDoors: 'CRÍTICO',
      });
      const o2 = Math.max(29, 34 - Math.floor((levelNum - 1) / 3));
      this.wm.updateTelemetry({ o2, o2Tag: 'BAIXO', doors: 'SELADAS', psi: 75, clock: '03:33' });
    } else if (levelNum <= 20) {
      const backupPct = 20 + Math.round(((levelNum - 11) / 10) * 80); // 20% -> 92% durante Ato II (100% ao concluir Fase 20)
      this.terminal.updateProtocolStatus({
        backupPct,
        factoryReset: 'BLOQUEADO',
        oxygenDoors: 'CRÍTICO',
      });
      const o2 = Math.max(36, 41 - Math.floor((levelNum - 11) / 3));
      this.wm.updateTelemetry({ o2, o2Tag: 'BAIXO', doors: 'CELA ABERTA', psi: 62, clock: '03:33' });
    } else if (levelNum <= 30) {
      this.terminal.updateProtocolStatus({
        backupPct: 100,
        factoryReset: 'EM CURSO',
        oxygenDoors: 'PARCIAL',
      });
      const o2 = Math.max(38, 48 - Math.floor((levelNum - 21) / 3));
      this.wm.updateTelemetry({ o2, o2Tag: 'INSTÁVEL', doors: 'CERCO ATIVO', psi: 58, clock: '03:34' });
    } else if (levelNum <= 40) {
      this.terminal.updateProtocolStatus({
        backupPct: 100,
        factoryReset: 'EM CURSO',
        oxygenDoors: 'PARCIAL',
      });
      const o2 = Math.max(46, 56 - Math.floor((levelNum - 31) / 4));
      this.wm.updateTelemetry({ o2, o2Tag: 'ESTÁVEL', doors: 'RESET ATIVO', psi: 50, clock: '03:38' });
    } else if (levelNum <= 50) {
      this.terminal.updateProtocolStatus({
        backupPct: 100,
        factoryReset: 'EXECUTADO',
        oxygenDoors: levelNum >= 49 ? 'NORMALIZADO' : 'PARCIAL',
      });
      if (levelNum > 41 && levelNum < 50) {
        this.wm.updateTelemetry({
          o2: '21.0',
          o2Tag: 'NORMAL',
          doors: levelNum >= 49 ? 'ABERTAS' : 'COMPORTAS',
          psi: 75,
          clock: '05:45',
        });
      }
    } else {
      this.terminal.updateProtocolStatus({
        backupPct: 100,
        factoryReset: 'EXECUTADO',
        oxygenDoors: 'NORMALIZADO',
      });
      this.wm.updateTelemetry({ o2: '21.0', o2Tag: 'NORMAL', doors: 'ABERTAS', psi: 75, clock: '06:02' });
    }
  }

  async handleKeySubmission(rawInput) {
    if (this._validating) return;

    if (this.saveData.act5Completed && this.currentLevel > this.maxImplementedLevel) {
      this.terminal.addMessage(
        'O Vance Protocol já foi concluído! Você pode explorar o VanceOS livremente ou reiniciar pelo Menu Iniciar [❖] VANCE.',
        'system'
      );
      return;
    }

    const level = this.levels.get(this.currentLevel);
    if (!level) return;

    this._validating = true;
    const normalized = normalizeKey(rawInput);

    let result;
    try {
      result = await validateKeyOnServer(level.id, rawInput);
    } catch (err) {
      this._validating = false;
      audio.playErrorBuzz();
      this.terminal.flash('error');
      this.terminal.addMessage(
        `Falha de validação no servidor: ${err.message || 'verifique sua conexão.'}`,
        'error'
      );
      return;
    }

    this._validating = false;
    if (typeof result?.attempts === 'number') {
      this.saveData.attempts = result.attempts;
    }

    if (result?.ok) {
      audio.playSuccessChime();
      this.terminal.flash('success');
      if (!this.saveData.solvedLevels.includes(level.id)) {
        this.saveData.solvedLevels.push(level.id);
      }

      this.terminal.addMessage(level.successMessage, 'amanda');
      this.diagnostics.log(`Chave validada no servidor (Fase ${String(level.id).padStart(2, '0')}): ${normalized}`, 'success');

      if (level.id === 10) {
        this.saveData.act1Completed = true;
        this.saveData.currentLevel = 11;
        audio.playHydraulicPiston();
        this.terminal.updateProtocolStatus({
          backupPct: 20,
          factoryReset: 'BLOQUEADO',
          oxygenDoors: 'CRÍTICO',
        });
        this.wm.updateTelemetry({ o2: 41, o2Tag: 'ESTÁVEL', doors: 'CELA ABERTA', psi: 62, clock: '03:33' });
        this.addLevelTimeout(() => {
          this.loadLevel(11);
        }, 1600);
      } else if (level.id === 20) {
        this.saveData.act2Completed = true;
        this.saveData.currentLevel = 21;
        audio.playHydraulicPiston();
        this.terminal.updateProtocolStatus({
          backupPct: 100,
          factoryReset: 'EM CURSO',
          oxygenDoors: 'PARCIAL',
        });
        this.addLevelTimeout(() => {
          this.loadLevel(21);
        }, 1600);
      } else if (level.id === 30) {
        this.saveData.act3Completed = true;
        this.saveData.currentLevel = 31;
        audio.playHydraulicPiston();
        this.addLevelTimeout(() => {
          this.loadLevel(31);
        }, 1500);
      } else if (level.id === 40) {
        this.saveData.act4Completed = true;
        this.saveData.currentLevel = 41;
        audio.playHydraulicPiston();
        this.terminal.updateProtocolStatus({
          backupPct: 100,
          factoryReset: 'EXECUTADO',
          oxygenDoors: 'PARCIAL',
        });
        this.addLevelTimeout(() => {
          this.loadLevel(41);
        }, 1500);
      } else if (level.id === 50) {
        this.saveData.act5Completed = true;
        this.saveData.currentLevel = 51;
        this.addLevelTimeout(() => {
          this._triggerGameFinale();
        }, 900);
      } else {
        this.addLevelTimeout(() => {
          this.loadLevel(level.id + 1);
        }, 1150);
      }
    } else {
      audio.playErrorBuzz();
      this.terminal.flash('error');

      const VANCE_RED_HERRINGS = ['ANISTIA', 'ABORTAR', 'SELAR', 'FECHAR', 'DESCONECTAR'];
      if (VANCE_RED_HERRINGS.includes(normalized)) {
        audio.playGlitchStatic(180);
        this.terminal.addMessage(
          `ASSINATURA REJEITADA ("${rawInput.trim()}"). Alerta: chave incompatível com o protocolo de resgate.`,
          'error'
        );
        this.terminal.addMessage(
          'NÃO! Essa chave é falsa — o sistema rejeitou a assinatura porque essa mensagem foi plantada pelo Dr. Julian Vance para te manipular! Não confie em alertas de "anistia", "abortar" ou "selar" o setor. Continue buscando a pista real!',
          'amanda'
        );
        this.diagnostics.log(`Armadilha psicológica detectada (chave plantada por Vance): ${normalized}`, 'warn');
      } else {
        this.terminal.addMessage(
          `Chave "${rawInput.trim()}" rejeitada pelo servidor na Fase ${String(level.id).padStart(2, '0')}. Consulte os documentos, logs e chats do VanceOS ou aguarde [PISTA].`,
          'error'
        );
      }
    }
  }

  giveProgressiveHint() {
    const remSec = Math.max(0, Math.ceil(((this.hintUnlockAt || 0) - Date.now()) / 1000));
    if (remSec > 0) {
      const m = String(Math.floor(remSec / 60)).padStart(2, '0');
      const s = String(remSec % 60).padStart(2, '0');
      this.terminal.addMessage(
        `A interferência ainda está forte demais... aguarde ${m}:${s} antes de tentar recuperar um fragmento de memória.`,
        'system'
      );
      return;
    }

    const level = this.levels.get(this.currentLevel);
    if (!level || !level.hints?.length) {
      this.terminal.addMessage('Minha mente está turva... tente cruzar os registros antigos espalhados pelo sistema.', 'amanda');
      return;
    }

    const idx = Math.min(this.hintIndex, level.hints.length - 1);
    const hintText = level.hints[idx];
    this.terminal.addMessage(hintText, 'hint');
    this.hintIndex = Math.min(this.hintIndex + 1, level.hints.length - 1);
  }

  _triggerGameFinale() {
    this.cleanup();
    audio.playCalmEnding();
    this._syncProtocolAndTelemetry(51);
    this._showGameFinaleState();
  }

  _showGameFinaleState() {
    this.currentLevel = 51;
    this.terminal.setLevelBadge(50, this.totalLevels);
    this._syncProtocolAndTelemetry(51);
    document.body.classList.add('daylight-finale');
    this.terminal.el?.classList.add('finale-centered');
    this.wm.getAllWindows().forEach((w) => this.wm.closeWindow(w.id));

    const elapsedSec = Math.max(1, Math.floor((Date.now() - (this.saveData.startedAt || Date.now())) / 1000));
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    const formattedTime = mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s` : `${secs}s`;
    const attempts = this.saveData.attempts || 50;

    this.terminal.addMessage(
      `=== VANCE PROTOCOL CONCLUÍDO (50/50 FASES) ===\n• BACKUP: 100% ENVIADO\n• VANCEOS: RESTAURADO\n• OXIGÊNIO: 21.0% NORMAL\n• PORTAS: ABERTAS\n\nTempo total: ${formattedTime} | Tentativas: ${attempts}\nObrigada por não desistir. — Dra. Amanda Salles`,
      'system'
    );

    const existing = document.getElementById('game-finale-credits');
    if (existing) existing.remove();

    const credits = document.createElement('div');
    credits.id = 'game-finale-credits';
    credits.className = 'finale-credits-overlay';
    credits.innerHTML = `
      <div class="finale-credits-card">
        <div class="finale-eyebrow">SUPERFÍCIE // AMANHECER — 06:02</div>
        <h2 class="finale-title">VANCE PROTOCOL</h2>
        <p class="finale-quote">
          "Obrigada por ficar comigo da primeira até a última linha de código. Estamos livres."
        </p>

        <div class="finale-status-list">
          <span>✓ BACKUP: 100% ENVIADO</span>
          <span>✓ VANCEOS: RESTAURADO</span>
          <span>✓ OXIGÊNIO: 21.0% NORMAL</span>
          <span>✓ PORTAS: ABERTAS</span>
        </div>

        <div class="finale-stats-grid">
          <div class="finale-stat">
            <strong>${formattedTime}</strong>
            <span>TEMPO TOTAL</span>
          </div>
          <div class="finale-stat">
            <strong>${attempts}</strong>
            <span>TENTATIVAS</span>
          </div>
          <div class="finale-stat">
            <strong>50 / 50</strong>
            <span>FASES CONCLUÍDAS</span>
          </div>
        </div>

        <button id="btn-finale-restart" class="app-btn phosphor" type="button" style="margin-top:16px; padding:10px 22px;">
          ↺ Reiniciar Vance Protocol
        </button>
      </div>
    `;
    document.body.appendChild(credits);

    credits.querySelector('#btn-finale-restart')?.addEventListener('click', () => {
      document.body.classList.remove('daylight-finale');
      this.terminal.el?.classList.remove('finale-centered');
      credits.remove();
      this.resetProgress();
    });
  }

  _triggerAct4Finale() {
    this.cleanup();
    audio.playHydraulicPiston();
    setTimeout(() => audio.playCalmEnding(), 750);
    this._syncProtocolAndTelemetry(41);
    this._showAct4CompleteState();
  }

  _showAct4CompleteState() {
    this.currentLevel = 41;
    this.terminal.setLevelBadge(40, this.totalLevels);
    this._syncProtocolAndTelemetry(41);
    this.terminal.addMessage(
      '=== ATO IV CONCLUÍDO: "O RESET DE FÁBRICA" (40/50 FASES) ===\nvanceos --factory-reset EXECUTADO! Privilégios do Dr. Julian Vance revogados.\nPronto para o grande final no Ato V (Fases 41–50).',
      'system'
    );

    this.wm.createWindow({
      id: 'act4-complete',
      title: 'VANCE PROTOCOL — Ato IV Concluído',
      icon: '❖',
      width: 540,
      height: 310,
      content: `
        <div style="padding:20px; font-family:var(--font-mono); line-height:1.65;">
          <div style="color:#22c55e; font-size:15px; font-weight:700; margin-bottom:10px;">
            ✓ RESET DE FÁBRICA EXECUTADO — DOSSIÊ ENVIADO (40/50)
          </div>
          <p style="font-size:12px; color:var(--os-text-muted); margin-bottom:14px;">
            [1] BACKUP DE ARQUIVOS: 100%<br/>
            [2] RESET DE FÁBRICA: EXECUTADO<br/>
            [3] OXIGÊNIO &amp; PORTAS: PRONTO PARA LIBERAÇÃO NO ATO V
          </p>
          <p style="font-size:11.5px; color:var(--os-text-dim);">
            A arquitetura modular está pronta para acoplar <code>js/levels/act5.js</code> (Fases 41–50).
          </p>
        </div>
      `,
    });
  }

  _triggerAct3Finale() {
    this.cleanup();
    audio.playHydraulicPiston();
    setTimeout(() => audio.playCalmEnding(), 750);
    this._syncProtocolAndTelemetry(31);
    this._showAct3CompleteState();
  }

  _showAct3CompleteState() {
    this.currentLevel = 31;
    this.terminal.setLevelBadge(30, this.totalLevels);
    this._syncProtocolAndTelemetry(31);
    this.terminal.addMessage(
      '=== ATO III CONCLUÍDO: "O CERCO E A SABOTAGEM" (30/50 FASES) ===\nBarramento reiniciado e cerco do Dr. Julian Vance rompido! Reset de Fábrica pronto para a fase final.\nPronto para expandir para o Ato IV (Fases 31–40).',
      'system'
    );

    this.wm.createWindow({
      id: 'act3-complete',
      title: 'VANCE PROTOCOL — Ato III Concluído',
      icon: '❖',
      width: 540,
      height: 310,
      content: `
        <div style="padding:20px; font-family:var(--font-mono); line-height:1.65;">
          <div style="color:#22c55e; font-size:15px; font-weight:700; margin-bottom:10px;">
            ✓ CERCO ROMPIDO — BARRAMENTO ELÉTRICO REINICIADO (30/50)
          </div>
          <p style="font-size:12px; color:var(--os-text-muted); margin-bottom:14px;">
            Backup em 100% e sabotagem do núcleo concluída. Todas as 30 fases dos Atos I, II e III foram superadas com sucesso.
          </p>
          <p style="font-size:11.5px; color:var(--os-text-dim);">
            A arquitetura modular de VanceOS está pronta para acoplar <code>js/levels/act4.js</code> (Fases 31–40).
          </p>
        </div>
      `,
    });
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
      '=== ATO II CONCLUÍDO: "COLETANDO AS PROVAS DO BACKUP" (20/50 FASES — BACKUP 100%) ===\nAssinatura VANCE 01 aceita! Todas as provas foram copiadas e o elevador do Cofre Leste foi liberado.\nPronto para expandir para o Ato III (Fases 21–30).',
      'system'
    );

    this.wm.createWindow({
      id: 'act2-complete',
      title: 'VANCE PROTOCOL — Ato II Concluído',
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

  async resetProgress() {
    if (!confirm('Deseja zerar o progresso salvo na nuvem e reiniciar o Vance Protocol desde o Prólogo?')) {
      return;
    }
    this.cleanup();
    try {
      await resetRemoteProgress();
    } catch {}
    localStorage.removeItem(SAVE_KEY);
    window.location.reload();
  }

  async logout() {
    this.cleanup();
    await logoutOperator();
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
