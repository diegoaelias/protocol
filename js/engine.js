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
  restoreRemoteActCheckpoint,
  consumeHintCreditOnServer,
  getRemoteHintBalance,
  subscribeHintBalance,
  getOperatorIdToken,
  syncRemoteSurvivalState,
  saveRemoteNickname,
} from './firebaseClient.js';

const SAVE_KEY = 'protocolo_amanda_save';
const SURVIVAL_SAVE_KEY = 'vance_survival_state';
const DEFAULT_TITLE = 'VanceOS v4.2 — Terminal Corporativo [SETOR 04]';

const OXYGEN_INITIAL_SEC = 5400; // 90 min (34.0% O2)
const OXYGEN_MAX_POOL_SEC = 7200; // 120 min máximo
const ACT_BONUS_SEC = 600; // +10 min por Ato concluído
const LEVEL_BONUS_SEC = 120; // +2 min a cada fase concluída
const PURGE_INITIAL_SEC = 600; // 10 min finais (Fases 42–50)
const PURGE_MAX_SEC = 900; // teto de 15 min na Purga Térmica com bônus por fase
const PENALTY_WRONG_OXYGEN = 90; // -90s chave incorreta no modo Oxigênio
const PENALTY_WRONG_PURGE = 45; // -45s chave incorreta no modo Purga Térmica
const PENALTY_TRAP = 150; // -150s armadilha plantada pelo Dr. Vance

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

    // Sistema Duplo de Sobrevivência com Timer Diegético
    this.survival = this._loadSurvivalState();
    this._survivalInterval = null;
    this._lastCloudSurvivalSyncAt = 0;
    this.isGameOver = false;

    // Créditos de dicas (5 grátis por conta + recarga via Asaas)
    this.hintCredits = 5;
    this.unlimitedHints = false;
    this._unsubHintBalance = null;
    this._consumingHint = false;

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
      onToggleAmanda: () => this.terminal?.toggleMinimize(),
      onMobileAppLaunched: () => this.terminal?.minimize(),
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
      onReportBug: () => this._openBugReportModal(),
      onOpenRanking: () => this._openRankingModal(),
      onEditNickname: () => this._promptNicknameModal({ required: false }),
      onOpenHintStore: () => this._openHintStoreModal(),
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

    // Carrega contador público de finalizações na página principal e vincula botão de Ranking
    this._hydrateLandingRankingCount();
    document.getElementById('btn-open-ranking-gate')?.addEventListener('click', () => {
      this._openRankingModal();
    });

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
        this.hintCredits = typeof remote.hintCredits === 'number' ? remote.hintCredits : 5;
        this.unlimitedHints = Boolean(remote.unlimitedHints);
        this.operatorNickname = String(remote.nickname || '').trim();
        this.terminal.setHintBalance(this.hintCredits, this.unlimitedHints);
        this._watchHintBalance();

        if (authGate) authGate.classList.add('hidden');

        // Exige escolha de codinome (nick) na primeira entrada para privacidade no Ranking
        if (!this.operatorNickname) {
          await this._promptNicknameModal({ required: true });
        }
        this._syncOperatorNicknameUI();

        // Reconcilia o timer de sobrevivência com o Firestore (prioriza a nuvem contra limpeza de cache/troca de domínio)
        if (remote.survival && typeof remote.survival.secondsRemaining === 'number') {
          const remoteSurv = this._normalizeSurvivalObj(remote.survival);
          const localSurv = this.survival;
          const sameMode = remoteSurv.timerMode === localSurv.timerMode;
          if (sameMode && localSurv.totalActiveSeconds > remoteSurv.totalActiveSeconds) {
            this.survival = {
              ...remoteSurv,
              secondsRemaining: Math.min(remoteSurv.secondsRemaining, localSurv.secondsRemaining),
              totalActiveSeconds: Math.max(remoteSurv.totalActiveSeconds, localSurv.totalActiveSeconds),
            };
          } else {
            this.survival = remoteSurv;
          }
          this._persistSurvivalState();
        } else {
          // Primeira sessão na nuvem com timer: grava estado inicial no Firestore
          this._syncSurvivalToCloud(true);
        }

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

    // Persiste estado de sobrevivência na nuvem apenas ao sair/ocultar a aba (economiza writes do Firestore)
    const flushExitSync = () => {
      this._persistSurvivalState();
      this._syncSurvivalToCloud(true);
    };
    window.addEventListener('beforeunload', flushExitSync);
    window.addEventListener('pagehide', flushExitSync);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushExitSync();
      }
    });
    window.addEventListener('vance-trap-triggered', (e) => {
      const reason = e?.detail?.reason || 'Arquivo sabotado pelo Dr. Julian Vance';
      this.triggerVanceTrap(reason);
    });

    if (this.saveData.act5Completed || targetLevel > this.maxImplementedLevel) {
      this.survival.timerMode = 'completed';
      this._persistSurvivalState();
      this._syncSurvivalEffects();
      this._showGameFinaleState();
    } else {
      // Sincroniza modo inicial caso o jogador retome em uma fase avançada sem estado prévio
      if (targetLevel >= 42 && this.survival.timerMode === 'oxygen') {
        this.survival.timerMode = 'purge';
        this.survival.secondsRemaining = PURGE_INITIAL_SEC;
        this.survival.actCheckpoint = {
          act: 5,
          level: 42,
          secondsRemaining: PURGE_INITIAL_SEC,
          timerMode: 'purge',
        };
        this._persistSurvivalState();
      }
      this._startSurvivalTimer();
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

    // Se retornou do checkout Asaas (?pagamento=sucesso), limpa URL e verifica saldo
    if (window.location.search.includes('pagamento=sucesso')) {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.hash);
      } catch {}
      getRemoteHintBalance()
        .then(({ hintCredits, unlimitedHints }) => {
          this.hintCredits = hintCredits;
          this.unlimitedHints = unlimitedHints;
          this.terminal.setHintBalance(this.hintCredits, this.unlimitedHints);
        })
        .catch(() => {});
    }

    // Atualiza Painel de Status dos 3 Estágios do Vance Protocol + Telemetria
    this._syncProtocolAndTelemetry(levelNum);

    // Estágio 2 — Purga Térmica (inicia na Fase 42 com 10:00)
    if (levelNum === 42 && this.survival.timerMode !== 'purge' && this.survival.timerMode !== 'completed') {
      this.survival.timerMode = 'purge';
      this.survival.secondsRemaining = PURGE_INITIAL_SEC;
      this.survival.actCheckpoint = {
        act: 5,
        level: 42,
        secondsRemaining: PURGE_INITIAL_SEC,
        timerMode: 'purge',
      };
      this._persistSurvivalState();
      this._syncSurvivalToCloud(true);
      this._startSurvivalTimer();
      this._syncSurvivalEffects();
      audio.playAirLeakAlarm();
      this.wm.flashTelemetry('danger', '⚠ PURGA TÉRMICA ATIVADA PELO DR. VANCE — 10:00 PARA SELAMENTO TOTAL');
      this.terminal.addMessage(
        '=== ALERTA CRÍTICO: PURGA TÉRMICA DO POÇO DE SAÍDA ATIVADA (10:00) ===\nO oxigênio foi estabilizado em 21.0%, mas o Dr. Julian Vance disparou o selamento térmico do Setor 04. Escape antes de 00:00!',
        'error'
      );
    } else {
      this._syncSurvivalEffects();
    }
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
    if (this._validating || this.isGameOver) return;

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
      result = await validateKeyOnServer(level.id, rawInput, this.survival?.totalActiveSeconds || null);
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
        this._awardActOxygenBonus(2, 11);
        audio.playHydraulicPiston();
        this.terminal.updateProtocolStatus({
          backupPct: 20,
          factoryReset: 'BLOQUEADO',
          oxygenDoors: 'CRÍTICO',
        });
        this.wm.updateTelemetry({ doors: 'CELA ABERTA', psi: 62, clock: '03:33' });
        this.addLevelTimeout(() => {
          this.loadLevel(11);
        }, 1600);
      } else if (level.id === 20) {
        this.saveData.act2Completed = true;
        this.saveData.currentLevel = 21;
        this._awardActOxygenBonus(3, 21);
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
        this._awardActOxygenBonus(4, 31);
        audio.playHydraulicPiston();
        this.addLevelTimeout(() => {
          this.loadLevel(31);
        }, 1500);
      } else if (level.id === 40) {
        this.saveData.act4Completed = true;
        this.saveData.currentLevel = 41;
        this._awardLevelTimeBonus(level.id);
        this.survival.actCheckpoint = {
          act: 5,
          level: 41,
          secondsRemaining: this.survival.secondsRemaining,
          timerMode: 'oxygen',
        };
        this._persistSurvivalState();
        audio.playHydraulicPiston();
        this.terminal.updateProtocolStatus({
          backupPct: 100,
          factoryReset: 'EXECUTADO',
          oxygenDoors: 'PARCIAL',
        });
        this.addLevelTimeout(() => {
          this.loadLevel(41);
        }, 1500);
      } else if (level.id === 41) {
        // Estabilização do Oxigênio na Fase 41 (Misturador de Ar)
        this.survival.timerMode = 'stabilized';
        this._persistSurvivalState();
        this._syncSurvivalEffects();
        this.wm.flashTelemetry('bonus', '✓ OXIGÊNIO ESTABILIZADO: 21.0% [ESTÁVEL] — FILTROS NOMINAIS');
        this.addLevelTimeout(() => {
          this.loadLevel(42);
        }, 1400);
      } else if (level.id === 50) {
        this.saveData.act5Completed = true;
        this.saveData.currentLevel = 51;
        this._stopSurvivalTimer();
        this.survival.timerMode = 'completed';
        this._persistSurvivalState();
        this._syncSurvivalEffects();
        this.addLevelTimeout(() => {
          this._triggerGameFinale();
        }, 900);
      } else {
        this._awardLevelTimeBonus(level.id);
        this.addLevelTimeout(() => {
          this.loadLevel(level.id + 1);
        }, 1150);
      }
    } else {
      this.terminal.flash('error');

      const VANCE_RED_HERRINGS = ['ANISTIA', 'ABORTAR', 'SELAR', 'FECHAR', 'DESCONECTAR'];
      if (VANCE_RED_HERRINGS.includes(normalized)) {
        audio.playGlitchStatic(180);
        this.terminal.addMessage(
          `ASSINATURA REJEITADA ("${rawInput.trim()}"). SABOTAGEM DETECTADA: -${PENALTY_TRAP}s na reserva de sobrevivência!`,
          'error'
        );
        this.terminal.addMessage(
          'NÃO! Essa chave é falsa — o sistema rejeitou a assinatura porque essa mensagem foi plantada pelo Dr. Julian Vance para sabotar o resgate! Não confie em alertas de "anistia", "abortar" ou "selar" o setor!',
          'amanda'
        );
        this.diagnostics.log(`Armadilha psicológica detectada (chave plantada por Vance): ${normalized} (-${PENALTY_TRAP}s)`, 'warn');
        this._applyTimePenalty(PENALTY_TRAP, 'trap');
      } else {
        const penalty = this.survival.timerMode === 'purge' ? PENALTY_WRONG_PURGE : PENALTY_WRONG_OXYGEN;
        const unitLabel = this.survival.timerMode === 'purge' ? 'da Purga Térmica' : 'de Oxigênio';
        this.terminal.addMessage(
          `Chave "${rawInput.trim()}" rejeitada na Fase ${String(level.id).padStart(2, '0')}. Penalidade de contenção: -${penalty}s ${unitLabel}.`,
          'error'
        );
        this.terminal.addMessage(
          this.survival.timerMode === 'purge'
            ? 'Cuidado! Cada tentativa errada acelera a purga térmica — as comportas estão fechando mais rápido!'
            : 'Ai! O sistema liberou gás das válvulas por causa do erro... o oxigênio caiu de repente! Confirme bem antes de tentar de novo!',
          'amanda'
        );
        this._applyTimePenalty(penalty, 'wrong');
      }
    }
  }

  async giveProgressiveHint() {
    if (this.isGameOver || this._consumingHint) return;

    const level = this.levels.get(this.currentLevel);
    if (!level || !level.hints?.length) {
      this.terminal.addMessage(
        'Minha mente está turva... tente cruzar os registros antigos espalhados pelo sistema.',
        'amanda'
      );
      return;
    }

    // Se todas as dicas desta fase já foram reveladas, apenas reexibe a última sem cobrar novo crédito
    if (this.hintIndex >= level.hints.length) {
      this.terminal.addMessage(
        `${level.hints[level.hints.length - 1]} (dica já desbloqueada — sem novo custo)`,
        'hint'
      );
      return;
    }

    // Sem saldo e sem Passe Ilimitado -> abre a loja de pacotes Asaas
    if (!this.unlimitedHints && this.hintCredits <= 0) {
      this._openHintStoreModal();
      return;
    }

    this._consumingHint = true;
    try {
      const res = await consumeHintCreditOnServer();
      this.hintCredits = res.hintCredits;
      this.unlimitedHints = res.unlimitedHints;
      this.terminal.setHintBalance(this.hintCredits, this.unlimitedHints);

      if (!res.ok) {
        this._openHintStoreModal();
        return;
      }

      const hintText = level.hints[this.hintIndex];
      this.hintIndex += 1;
      const saldoTxt = this.unlimitedHints
        ? 'Passe Ilimitado'
        : `${this.hintCredits} dica(s) restante(s)`;
      this.terminal.addMessage(hintText, 'hint', `MEMÓRIA // AMANDA (${saldoTxt})`);
    } catch (err) {
      audio.playErrorBuzz();
      this.terminal.addMessage(
        `Não foi possível validar o crédito de dica no servidor: ${err.message || 'tente novamente.'}`,
        'error'
      );
    } finally {
      this._consumingHint = false;
    }
  }

  _watchHintBalance() {
    if (this._unsubHintBalance) {
      try {
        this._unsubHintBalance();
      } catch {}
    }
    try {
      this._unsubHintBalance = subscribeHintBalance(({ hintCredits, unlimitedHints }) => {
        const gainedCredits = hintCredits > this.hintCredits;
        const gainedUnlimited = unlimitedHints && !this.unlimitedHints;

        this.hintCredits = hintCredits;
        this.unlimitedHints = unlimitedHints;
        this.terminal.setHintBalance(this.hintCredits, this.unlimitedHints);

        if (gainedCredits || gainedUnlimited) {
          audio.playSuccessChime();
          document.getElementById('hint-store-overlay')?.remove();
          const msg = gainedUnlimited
            ? '✓ PASSE ILIMITADO ATIVADO! Dicas ilimitadas liberadas nas 50 fases.'
            : `✓ RECARGA CONFIRMADA! Saldo atual: ${hintCredits} dicas disponíveis.`;
          this.wm.flashTelemetry('bonus', msg);
          this.terminal.addMessage(msg, 'system');
        }
      });
    } catch {}
  }

  _openHintStoreModal() {
    const existing = document.getElementById('hint-store-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'hint-store-overlay';
    overlay.className = 'hint-store-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="hint-store-card">
        <div class="hint-store-header">
          <div>
            <div class="hint-store-eyebrow">VANCE_OS // AMPLIFICADOR DE MEMÓRIA</div>
            <h2 class="hint-store-title">Créditos de Dicas Esgotados</h2>
          </div>
          <button id="hint-store-close" class="hint-store-close" type="button" title="Fechar">✕</button>
        </div>

        <p class="hint-store-sub">
          Sua conta inclui <strong>5 dicas gratuitas</strong>. Adquira um pacote via <strong>Pix ou Cartão (Asaas)</strong> para liberar mais pistas imediatamente — seu saldo é salvo na nuvem e não zera se você reiniciar o jogo.
        </p>

        <div class="hint-pack-grid">
          <div class="hint-pack-card">
            <div class="hint-pack-name">Pacote Emergência</div>
            <div class="hint-pack-qty">+5 Dicas</div>
            <div class="hint-pack-price">R$ 7,90</div>
            <div class="hint-pack-desc">Ideal para destravar enigmas pontuais.</div>
            <button class="hint-pack-btn" data-pack="pack_5" type="button">Comprar +5 Dicas</button>
          </div>

          <div class="hint-pack-card popular">
            <span class="hint-pack-badge">MAIS POPULAR</span>
            <div class="hint-pack-name">Pacote Investigador</div>
            <div class="hint-pack-qty">+15 Dicas</div>
            <div class="hint-pack-price">R$ 14,90</div>
            <div class="hint-pack-desc">Melhor custo-benefício para avançar nos Atos II–V.</div>
            <button class="hint-pack-btn primary" data-pack="pack_15" type="button">Comprar +15 Dicas</button>
          </div>

          <div class="hint-pack-card">
            <div class="hint-pack-name">Passe Operador</div>
            <div class="hint-pack-qty">∞ Ilimitado</div>
            <div class="hint-pack-price">R$ 24,90</div>
            <div class="hint-pack-desc">Dicas ilimitadas para todas as 50 fases, para sempre.</div>
            <button class="hint-pack-btn" data-pack="unlimited" type="button">Desbloquear Ilimitado</button>
          </div>
        </div>

        <div class="hint-redeem-box">
          <div class="hint-redeem-label">🎁 TEM UM CÓDIGO DE PRESENTE?</div>
          <form id="hint-redeem-form" class="hint-redeem-row" autocomplete="off">
            <input
              id="hint-redeem-input"
              class="bug-field-input"
              type="text"
              maxlength="32"
              placeholder="Digite o código (ex: VANCE-VIP2026)"
              style="text-transform:uppercase; font-family:var(--font-mono);"
            />
            <button id="hint-redeem-btn" class="hint-pack-btn primary" type="submit" style="width:auto; padding:9px 16px; white-space:nowrap;">
              Resgatar
            </button>
          </form>
        </div>

        <div id="hint-store-status" class="hint-store-status"></div>

        <div class="hint-store-footer">
          <button id="hint-store-refresh" class="hint-refresh-btn" type="button">
            ↻ Já paguei — Atualizar saldo
          </button>
          <span class="hint-store-secure">🔒 Pagamento seguro via Asaas (Pix instantâneo / Cartão)</span>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const statusEl = overlay.querySelector('#hint-store-status');
    const closeModal = () => overlay.remove();

    overlay.querySelector('#hint-store-close')?.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    // Resgate de Código Promocional / Presente (+5, +15 ou Full Acesso)
    const redeemForm = overlay.querySelector('#hint-redeem-form');
    const redeemInput = overlay.querySelector('#hint-redeem-input');
    const redeemBtn = overlay.querySelector('#hint-redeem-btn');
    redeemForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = (redeemInput?.value || '').trim().toUpperCase();
      if (code.length < 3) {
        if (statusEl) {
          statusEl.style.color = '#fbbf24';
          statusEl.textContent = 'Digite um código válido para resgatar.';
        }
        return;
      }
      if (redeemBtn) redeemBtn.disabled = true;
      if (statusEl) {
        statusEl.style.color = '#38bdf8';
        statusEl.textContent = 'Validando código de presente...';
      }
      try {
        const idToken = await getOperatorIdToken();
        const resp = await fetch('/api/redeem-code', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ code }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) {
          throw new Error(data.error || 'Código inválido.');
        }

        const bal = await getRemoteHintBalance();
        this.hintCredits = bal.hintCredits;
        this.unlimitedHints = bal.unlimitedHints;
        this.terminal.setHintBalance(this.hintCredits, this.unlimitedHints);
        audio.playSuccessChime();
        const msg = `🎁 CÓDIGO "${data.code}" RESGATADO: ${data.rewardLabel}!`;
        this.wm.flashTelemetry('bonus', msg);
        this.terminal.addMessage(msg, 'system');
        closeModal();
      } catch (err) {
        if (statusEl) {
          statusEl.style.color = '#f87171';
          statusEl.textContent = err.message || 'Não foi possível resgatar o código.';
        }
      } finally {
        if (redeemBtn) redeemBtn.disabled = false;
      }
    });

    overlay.querySelector('#hint-store-refresh')?.addEventListener('click', async () => {
      if (statusEl) {
        statusEl.style.color = '#94a3b8';
        statusEl.textContent = 'Consultando confirmação de pagamento no servidor...';
      }
      try {
        const { hintCredits, unlimitedHints } = await getRemoteHintBalance();
        this.hintCredits = hintCredits;
        this.unlimitedHints = unlimitedHints;
        this.terminal.setHintBalance(this.hintCredits, this.unlimitedHints);
        if (unlimitedHints || hintCredits > 0) {
          audio.playSuccessChime();
          closeModal();
        } else if (statusEl) {
          statusEl.style.color = '#fbbf24';
          statusEl.textContent = 'Pagamento ainda não confirmado. Se acabou de pagar via Pix, aguarde alguns segundos e clique novamente.';
        }
      } catch (err) {
        if (statusEl) {
          statusEl.style.color = '#f87171';
          statusEl.textContent = `Erro ao consultar saldo: ${err.message || err}`;
        }
      }
    });

    overlay.querySelectorAll('[data-pack]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const packId = btn.getAttribute('data-pack');
        const allBtns = overlay.querySelectorAll('[data-pack]');
        allBtns.forEach((b) => (b.disabled = true));
        if (statusEl) {
          statusEl.style.color = '#38bdf8';
          statusEl.textContent = 'Gerando checkout seguro no Asaas...';
        }

        try {
          const idToken = await getOperatorIdToken();
          const resp = await fetch('/api/create-checkout', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ packId }),
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.checkoutUrl) {
            throw new Error(data.error || 'Falha ao iniciar pagamento no Asaas.');
          }

          window.open(data.checkoutUrl, '_blank', 'noopener,noreferrer');
          if (statusEl) {
            statusEl.style.color = '#4ade80';
            statusEl.innerHTML = `Checkout aberto em nova aba! Assim que o pagamento for confirmado, seus créditos entram automaticamente. <a href="${data.checkoutUrl}" target="_blank" rel="noopener noreferrer" style="color:#38bdf8; text-decoration:underline;">Abrir link novamente</a>`;
          }
        } catch (err) {
          if (statusEl) {
            statusEl.style.color = '#f87171';
            statusEl.textContent = `Erro: ${err.message || err}`;
          }
        } finally {
          allBtns.forEach((b) => (b.disabled = false));
        }
      });
    });
  }

  _openBugReportModal() {
    const existing = document.getElementById('bug-report-overlay');
    if (existing) existing.remove();

    const levelNum = Math.min(50, Math.max(1, this.currentLevel || 1));
    const overlay = document.createElement('div');
    overlay.id = 'bug-report-overlay';
    overlay.className = 'hint-store-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="hint-store-card" style="width:min(520px, 100%);">
        <div class="hint-store-header">
          <div>
            <div class="hint-store-eyebrow">VANCE_OS // RELATÓRIO DE ANOMALIA</div>
            <h2 class="hint-store-title">Reportar Bug</h2>
          </div>
          <button id="bug-modal-close" class="hint-store-close" type="button" title="Fechar">✕</button>
        </div>

        <p class="hint-store-sub" style="margin-bottom:14px;">
          Encontrou algum erro, trava ou comportamento estranho na <strong>Fase ${String(levelNum).padStart(2, '0')}</strong>? Descreva abaixo para a equipe corrigir rapidamente.
        </p>

        <form id="bug-report-form" class="bug-report-form">
          <label class="bug-field-label" for="bug-category">Categoria</label>
          <select id="bug-category" class="bug-field-input">
            <option value="Bug na fase">Bug na fase / enigma</option>
            <option value="Visual / Layout">Visual / Layout / Tela</option>
            <option value="Áudio">Áudio / Som</option>
            <option value="Timer / Progresso">Timer / Progresso salvo</option>
            <option value="Pagamento / Dicas">Pagamento / Dicas</option>
            <option value="Outro">Outro</option>
          </select>

          <label class="bug-field-label" for="bug-description">O que aconteceu?</label>
          <textarea
            id="bug-description"
            class="bug-field-input"
            rows="4"
            maxlength="2000"
            placeholder="Conte o que você fez e o que deu errado..."
            required
          ></textarea>

          <div id="bug-report-status" class="hint-store-status" style="margin:6px 0 8px;"></div>

          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button id="bug-cancel-btn" class="hint-pack-btn" type="button" style="width:auto; padding:8px 14px;">Cancelar</button>
            <button id="bug-submit-btn" class="hint-pack-btn primary" type="submit" style="width:auto; padding:8px 18px;">Enviar Relato</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeModal = () => overlay.remove();
    overlay.querySelector('#bug-modal-close')?.addEventListener('click', closeModal);
    overlay.querySelector('#bug-cancel-btn')?.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    const form = overlay.querySelector('#bug-report-form');
    const statusEl = overlay.querySelector('#bug-report-status');
    const submitBtn = overlay.querySelector('#bug-submit-btn');

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const category = overlay.querySelector('#bug-category')?.value || 'Bug na fase';
      const description = overlay.querySelector('#bug-description')?.value?.trim() || '';
      if (description.length < 5) {
        if (statusEl) {
          statusEl.style.color = '#fbbf24';
          statusEl.textContent = 'Descreva o problema com pelo menos 5 caracteres.';
        }
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (statusEl) {
        statusEl.style.color = '#38bdf8';
        statusEl.textContent = 'Enviando relato ao servidor...';
      }

      try {
        const idToken = await getOperatorIdToken();
        const resp = await fetch('/api/report-bug', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            category,
            description,
            currentLevel: levelNum,
            timerMode: this.survival?.timerMode || 'oxygen',
            url: window.location.href,
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) {
          throw new Error(data.error || 'Falha ao enviar relato.');
        }

        audio.playSuccessChime();
        if (statusEl) {
          statusEl.style.color = '#4ade80';
          statusEl.textContent = '✓ Bug reportado com sucesso! Obrigado por ajudar a melhorar o Vance Protocol.';
        }
        setTimeout(closeModal, 1400);
      } catch (err) {
        if (submitBtn) submitBtn.disabled = false;
        if (statusEl) {
          statusEl.style.color = '#f87171';
          statusEl.textContent = `Erro: ${err.message || err}`;
        }
      }
    });
  }

  async _hydrateLandingRankingCount() {
    const countEl = document.getElementById('auth-completions-count');
    if (!countEl) return;
    try {
      const resp = await fetch('/api/ranking');
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.ok) {
        countEl.textContent = String(data.totalCompletions ?? 0);
      }
    } catch {
      countEl.textContent = '0';
    }
  }

  _openRankingModal() {
    const existing = document.getElementById('ranking-modal-overlay');
    if (existing) existing.remove();

    const esc = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const fmtDur = (totalSec) => {
      const sec = Math.max(1, Math.floor(Number(totalSec) || 0));
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      return h > 0
        ? `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`
        : `${m}m ${String(s).padStart(2, '0')}s`;
    };

    const overlay = document.createElement('div');
    overlay.id = 'ranking-modal-overlay';
    overlay.className = 'hint-store-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="hint-store-card" style="width:min(760px, 100%); max-height:88dvh; display:flex; flex-direction:column;">
        <div class="hint-store-header">
          <div>
            <div class="hint-store-eyebrow">VANCE PROTOCOL // HALL DA FAMA OFICIAL</div>
            <h2 class="hint-store-title">🏆 Ranking de Operadores</h2>
          </div>
          <button id="ranking-modal-close" class="hint-store-close" type="button" title="Fechar">✕</button>
        </div>

        <div class="ranking-modal-stats">
          <div class="ranking-stat-pill">
            <strong id="rm-completions">—</strong>
            <span>VEZES FINALIZADO</span>
          </div>
          <div class="ranking-stat-pill">
            <strong id="rm-finishers">—</strong>
            <span>OPERADORES NO HALL</span>
          </div>
        </div>

        <div class="ranking-table-scroll">
          <table class="ranking-modal-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Operador</th>
                <th>Tempo Líquido</th>
                <th>Tentativas</th>
                <th>Finalizações</th>
              </tr>
            </thead>
            <tbody id="rm-tbody">
              <tr><td colspan="5" style="text-align:center; padding:22px; color:#94a3b8;">Carregando ranking...</td></tr>
            </tbody>
          </table>
        </div>

        <div class="hint-store-footer" style="margin-top:12px;">
          <button id="rm-refresh-btn" class="hint-refresh-btn" type="button">↻ Atualizar</button>
          <a href="/ranking" target="_blank" rel="noopener noreferrer" class="hint-refresh-btn" style="text-decoration:none;">
            ↗ Abrir página completa (/ranking)
          </a>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeModal = () => overlay.remove();
    overlay.querySelector('#ranking-modal-close')?.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    const loadData = async () => {
      const tbody = overlay.querySelector('#rm-tbody');
      const compEl = overlay.querySelector('#rm-completions');
      const finEl = overlay.querySelector('#rm-finishers');
      try {
        const resp = await fetch('/api/ranking');
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) throw new Error(data.error || 'Erro ao carregar.');

        if (compEl) compEl.textContent = String(data.totalCompletions ?? 0);
        if (finEl) finEl.textContent = String(data.uniqueFinishers ?? 0);

        const landingCount = document.getElementById('auth-completions-count');
        if (landingCount) landingCount.textContent = String(data.totalCompletions ?? 0);

        const entries = data.entries || [];
        if (!entries.length) {
          tbody.innerHTML =
            '<tr><td colspan="5" style="text-align:center; padding:24px; color:#94a3b8;">Nenhum operador completou as 50 fases ainda. Seja o primeiro a salvar a Dra. Amanda!</td></tr>';
          return;
        }

        tbody.innerHTML = entries
          .map((e) => {
            const medal = e.rank === 1 ? '🥇' : e.rank === 2 ? '🥈' : e.rank === 3 ? '🥉' : `#${e.rank}`;
            return `
              <tr>
                <td style="font-weight:700;">${medal}</td>
                <td>${esc(e.displayName)}</td>
                <td style="color:#4ade80; font-weight:700;">${fmtDur(e.durationSec)}</td>
                <td>${e.attempts}</td>
                <td>${e.completionsCount}x</td>
              </tr>
            `;
          })
          .join('');
      } catch (err) {
        if (tbody) {
          tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:20px; color:#f87171;">${esc(
            err.message || 'Falha ao buscar ranking.'
          )}</td></tr>`;
        }
      }
    };

    overlay.querySelector('#rm-refresh-btn')?.addEventListener('click', loadData);
    loadData();
  }

  _syncOperatorNicknameUI() {
    const lbl = document.getElementById('start-user-label');
    if (lbl && this.operatorNickname) {
      lbl.textContent = `OPERADOR: ${this.operatorNickname.toUpperCase()} // S-04`;
    }
  }

  _promptNicknameModal({ required = false } = {}) {
    return new Promise((resolve) => {
      const existing = document.getElementById('nickname-modal-overlay');
      if (existing) existing.remove();

      const overlay = document.createElement('div');
      overlay.id = 'nickname-modal-overlay';
      overlay.className = 'hint-store-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML = `
        <div class="hint-store-card" style="width:min(460px, 100%);">
          <div class="hint-store-header">
            <div>
              <div class="hint-store-eyebrow">VANCE_OS // IDENTIDADE DO OPERADOR</div>
              <h2 class="hint-store-title">${required ? 'Escolha seu Codinome (Nick)' : 'Alterar Codinome (Nick)'}</h2>
            </div>
            ${required ? '' : '<button id="nick-modal-close" class="hint-store-close" type="button" title="Fechar">✕</button>'}
          </div>

          <p class="hint-store-sub" style="margin-bottom:14px;">
            Este codinome será exibido no <strong>Hall da Fama (Ranking)</strong> — seu nome real e e-mail do Google nunca ficam públicos.
          </p>

          <form id="nickname-form" class="bug-report-form" autocomplete="off">
            <label class="bug-field-label" for="nickname-input">Codinome (3 a 20 caracteres)</label>
            <input
              id="nickname-input"
              class="bug-field-input"
              type="text"
              minlength="3"
              maxlength="20"
              placeholder="Ex: GHOST_S04, NEO, AMANDA_FAN..."
              value="${(this.operatorNickname || '').replace(/"/g, '&quot;')}"
              required
            />
            <div id="nickname-status" class="hint-store-status" style="margin:4px 0 8px;"></div>
            <div style="display:flex; gap:10px; justify-content:flex-end;">
              ${required ? '' : '<button id="nick-cancel-btn" class="hint-pack-btn" type="button" style="width:auto; padding:8px 14px;">Cancelar</button>'}
              <button id="nick-save-btn" class="hint-pack-btn primary" type="submit" style="width:auto; padding:9px 18px;">Confirmar Codinome</button>
            </div>
          </form>
        </div>
      `;

      document.body.appendChild(overlay);
      const input = overlay.querySelector('#nickname-input');
      const statusEl = overlay.querySelector('#nickname-status');
      const saveBtn = overlay.querySelector('#nick-save-btn');
      setTimeout(() => input?.focus(), 60);

      const closeModal = (savedNick = null) => {
        overlay.remove();
        resolve(savedNick);
      };

      if (!required) {
        overlay.querySelector('#nick-modal-close')?.addEventListener('click', () => closeModal(null));
        overlay.querySelector('#nick-cancel-btn')?.addEventListener('click', () => closeModal(null));
        overlay.addEventListener('click', (e) => {
          if (e.target === overlay) closeModal(null);
        });
      }

      overlay.querySelector('#nickname-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const raw = (input?.value || '').trim();
        if (raw.length < 3 || raw.length > 20) {
          if (statusEl) {
            statusEl.style.color = '#fbbf24';
            statusEl.textContent = 'Use entre 3 e 20 caracteres (letras, números, _ ou -).';
          }
          return;
        }
        if (raw.includes('@')) {
          if (statusEl) {
            statusEl.style.color = '#fbbf24';
            statusEl.textContent = 'Não use e-mail como codinome.';
          }
          return;
        }

        if (saveBtn) saveBtn.disabled = true;
        if (statusEl) {
          statusEl.style.color = '#38bdf8';
          statusEl.textContent = 'Registrando codinome no servidor...';
        }

        try {
          const saved = await saveRemoteNickname(raw);
          this.operatorNickname = saved;
          this._syncOperatorNicknameUI();
          audio.playSuccessChime();
          closeModal(saved);
        } catch (err) {
          if (saveBtn) saveBtn.disabled = false;
          if (statusEl) {
            statusEl.style.color = '#f87171';
            statusEl.textContent = err.message || 'Erro ao salvar codinome.';
          }
        }
      });
    });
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

    const elapsedSec =
      this.survival?.totalActiveSeconds > 0
        ? this.survival.totalActiveSeconds
        : Math.max(1, Math.floor((Date.now() - (this.saveData.startedAt || Date.now())) / 1000));
    const hrs = Math.floor(elapsedSec / 3600);
    const mins = Math.floor((elapsedSec % 3600) / 60);
    const secs = elapsedSec % 60;
    const formattedTime =
      hrs > 0
        ? `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`
        : mins > 0
          ? `${mins}m ${String(secs).padStart(2, '0')}s`
          : `${secs}s`;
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

        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:16px;">
          <button id="btn-finale-ranking" class="app-btn primary" type="button" style="padding:10px 18px;">
            🏆 Ver Hall da Fama (Ranking)
          </button>
          <button id="btn-finale-restart" class="app-btn phosphor" type="button" style="padding:10px 22px;">
            ↺ Reiniciar Vance Protocol
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(credits);

    credits.querySelector('#btn-finale-ranking')?.addEventListener('click', () => {
      this._openRankingModal();
    });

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

  async resetProgress(skipConfirm = false) {
    if (!skipConfirm && !confirm('Deseja zerar o progresso salvo na nuvem e reiniciar o Vance Protocol desde o Prólogo?')) {
      return;
    }
    this._stopSurvivalTimer();
    audio.stopSurvivalAudio();
    this.cleanup();
    try {
      await resetRemoteProgress();
    } catch {}
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(SURVIVAL_SAVE_KEY);
    window.location.reload();
  }

  // ==========================================================================
  // SISTEMA DUPLO DE SOBREVIVÊNCIA (OXIGÊNIO / PURGA TÉRMICA / GAME OVER)
  // ==========================================================================

  _normalizeSurvivalObj(p) {
    const fallback = {
      v: 2,
      secondsRemaining: OXYGEN_INITIAL_SEC,
      timerMode: 'oxygen',
      totalActiveSeconds: 0,
      actCheckpoint: {
        act: 1,
        level: 1,
        secondsRemaining: OXYGEN_INITIAL_SEC,
        timerMode: 'oxygen',
      },
    };
    if (!p || typeof p !== 'object') return fallback;
    const validMode = ['oxygen', 'purge', 'stabilized', 'completed'].includes(p.timerMode)
      ? p.timerMode
      : 'oxygen';
    let sec =
      typeof p.secondsRemaining === 'number' && !Number.isNaN(p.secondsRemaining)
        ? Math.max(0, Math.min(OXYGEN_MAX_POOL_SEC, Math.floor(p.secondsRemaining)))
        : OXYGEN_INITIAL_SEC;

    if ((Number(p.v) || 1) < 2 && validMode === 'oxygen') {
      sec = Math.min(OXYGEN_MAX_POOL_SEC, sec + 1800);
    }

    return {
      v: 2,
      secondsRemaining: sec,
      timerMode: validMode,
      totalActiveSeconds: Math.max(0, Math.floor(Number(p.totalActiveSeconds) || 0)),
      actCheckpoint:
        p.actCheckpoint && typeof p.actCheckpoint.level === 'number'
          ? {
              act: Number(p.actCheckpoint.act) || 1,
              level: Number(p.actCheckpoint.level) || 1,
              secondsRemaining: Math.max(
                60,
                Math.min(
                  OXYGEN_MAX_POOL_SEC,
                  Math.floor(Number(p.actCheckpoint.secondsRemaining) || OXYGEN_INITIAL_SEC) +
                    ((Number(p.v) || 1) < 2 && p.actCheckpoint.timerMode !== 'purge' ? 1800 : 0)
                )
              ),
              timerMode: p.actCheckpoint.timerMode === 'purge' ? 'purge' : 'oxygen',
            }
          : fallback.actCheckpoint,
    };
  }

  _loadSurvivalState() {
    try {
      const raw = localStorage.getItem(SURVIVAL_SAVE_KEY);
      if (!raw) return this._normalizeSurvivalObj(null);
      return this._normalizeSurvivalObj(JSON.parse(raw));
    } catch {
      return this._normalizeSurvivalObj(null);
    }
  }

  _persistSurvivalState() {
    try {
      localStorage.setItem(SURVIVAL_SAVE_KEY, JSON.stringify(this.survival));
    } catch {
      // ignore quota error
    }
  }

  _syncSurvivalToCloud(force = false) {
    if (!this.operatorUser) return;
    const now = Date.now();
    if (!force && now - this._lastCloudSurvivalSyncAt < 15000) return;
    this._lastCloudSurvivalSyncAt = now;
    syncRemoteSurvivalState(this.survival).catch(() => {});
  }

  _startSurvivalTimer() {
    this._stopSurvivalTimer();
    this._syncSurvivalEffects();
    if (this.survival.timerMode === 'completed') return;

    this._survivalInterval = setInterval(() => {
      if (this.isGameOver) return;
      if (this.survival.timerMode !== 'oxygen' && this.survival.timerMode !== 'purge') return;

      this.survival.totalActiveSeconds += 1;
      this.survival.secondsRemaining = Math.max(0, this.survival.secondsRemaining - 1);
      this._persistSurvivalState();
      this._syncSurvivalEffects();

      // Alertas sonoros progressivos da Purga Térmica
      if (this.survival.timerMode === 'purge' && this.survival.secondsRemaining > 0) {
        if (this.survival.secondsRemaining <= 60) {
          audio.playThermalBeep(true);
        } else if (this.survival.secondsRemaining <= 180 && this.survival.secondsRemaining % 4 === 0) {
          audio.playThermalBeep(false);
        }
      }

      if (this.survival.secondsRemaining <= 0) {
        this._triggerGameOver();
      }
    }, 1000);
  }

  _stopSurvivalTimer() {
    if (this._survivalInterval) {
      clearInterval(this._survivalInterval);
      this._survivalInterval = null;
    }
  }

  _getOxygenPctString() {
    const pct = Math.max(0, Math.min(45.0, (this.survival.secondsRemaining / OXYGEN_INITIAL_SEC) * 34.0));
    return pct.toFixed(1);
  }

  _syncSurvivalEffects() {
    const mode = this.survival.timerMode;
    const sec = this.survival.secondsRemaining;
    const o2PctStr = this._getOxygenPctString();
    const o2Num = parseFloat(o2PctStr);

    this.wm.updateSurvivalTelemetry({
      mode,
      secondsRemaining: sec,
      o2PctStr,
    });

    document.body.classList.remove('hypoxia-low', 'hypoxia-critical', 'purge-warn', 'purge-critical');

    if (mode === 'oxygen') {
      if (o2Num < 3.0) {
        document.body.classList.add('hypoxia-critical');
        audio.setHeartbeat('fast');
        this.terminal.setHypoxiaLevel(3);
      } else if (o2Num < 10.0) {
        document.body.classList.add('hypoxia-low');
        audio.setHeartbeat('slow');
        this.terminal.setHypoxiaLevel(2);
      } else if (o2Num < 20.0) {
        audio.setHeartbeat('off');
        this.terminal.setHypoxiaLevel(1);
      } else {
        audio.setHeartbeat('off');
        this.terminal.setHypoxiaLevel(0);
      }
    } else if (mode === 'purge') {
      audio.setHeartbeat('off');
      this.terminal.setHypoxiaLevel(0);
      if (sec <= 60) {
        document.body.classList.add('purge-critical');
      } else if (sec <= 180) {
        document.body.classList.add('purge-warn');
      }
    } else {
      audio.setHeartbeat('off');
      this.terminal.setHypoxiaLevel(0);
    }
  }

  _awardLevelTimeBonus(levelId) {
    if (this.survival.timerMode === 'oxygen') {
      this.survival.secondsRemaining = Math.min(
        OXYGEN_MAX_POOL_SEC,
        this.survival.secondsRemaining + LEVEL_BONUS_SEC
      );
      this._persistSurvivalState();
      this._syncSurvivalToCloud(true);
      this._syncSurvivalEffects();
      this.wm.flashTelemetry('bonus', `✓ FASE ${String(levelId).padStart(2, '0')} CONCLUÍDA: +02:00 DE OXIGÊNIO`);
    } else if (this.survival.timerMode === 'purge') {
      this.survival.secondsRemaining = Math.min(
        PURGE_MAX_SEC,
        this.survival.secondsRemaining + LEVEL_BONUS_SEC
      );
      this._persistSurvivalState();
      this._syncSurvivalToCloud(true);
      this._syncSurvivalEffects();
      this.wm.flashTelemetry('bonus', `✓ COMPORTA LIBERADA: +02:00 NA PURGA TÉRMICA`);
    }
  }

  _awardActOxygenBonus(nextAct, nextLevel) {
    if (this.survival.timerMode === 'oxygen') {
      this.survival.secondsRemaining = Math.min(
        OXYGEN_MAX_POOL_SEC,
        this.survival.secondsRemaining + ACT_BONUS_SEC
      );
    }
    this.survival.actCheckpoint = {
      act: nextAct,
      level: nextLevel,
      secondsRemaining: this.survival.secondsRemaining,
      timerMode: this.survival.timerMode === 'purge' ? 'purge' : 'oxygen',
    };
    this._persistSurvivalState();
    this._syncSurvivalToCloud(true);
    this._syncSurvivalEffects();
    this.wm.flashTelemetry('bonus', '✓ FILTROS AUXILIARES ATIVADOS: +10:00 DE OXIGÊNIO (CHECKPOINT SALVO)');
    this.terminal.addMessage(
      `[SUPORTE DE VIDA] Filtros auxiliares de ar ativados (+10:00 O₂). Checkpoint salvo no início do Ato ${nextAct} (Fase ${String(nextLevel).padStart(2, '0')}).`,
      'system'
    );
  }

  _applyTimePenalty(seconds, kind = 'wrong') {
    if (this.isGameOver) return;
    if (this.survival.timerMode !== 'oxygen' && this.survival.timerMode !== 'purge') return;

    this.survival.secondsRemaining = Math.max(0, this.survival.secondsRemaining - seconds);
    this._persistSurvivalState();
    this._syncSurvivalToCloud(true);
    this._syncSurvivalEffects();

    audio.playAirLeakAlarm();
    const toastMsg =
      kind === 'trap'
        ? `⚠ SABOTAGEM DO DR. VANCE: -${seconds}s NA RESERVA DE SOBREVIVÊNCIA!`
        : this.survival.timerMode === 'purge'
          ? `⚠ ERRO DE ACESSO: PURGA TÉRMICA ACELERADA (-${seconds}s)`
          : `⚠ VAZAMENTO DE VÁLVULA: -${seconds}s DE OXIGÊNIO`;
    this.wm.flashTelemetry('danger', toastMsg);

    if (this.survival.secondsRemaining <= 0) {
      this._triggerGameOver();
    }
  }

  triggerVanceTrap(reason = 'Armadilha do Dr. Julian Vance acionada') {
    if (this.isGameOver) return;
    audio.playGlitchStatic(220);
    this.terminal.addMessage(
      `[SABOTAGEM DETECTADA] ${reason} — Penalidade de -${PENALTY_TRAP}s aplicada ao sistema de contenção!`,
      'error'
    );
    this.terminal.addMessage(
      'Era uma armadilha do Julian!! O sistema drenou a reserva de emergência assim que você acionou isso!',
      'amanda'
    );
    this._applyTimePenalty(PENALTY_TRAP, 'trap');
  }

  _triggerGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this._stopSurvivalTimer();
    this.cleanup();

    const mode = this.survival.timerMode === 'purge' ? 'purge' : 'oxygen';
    this.wm.lockAllWindows(true);
    this.terminal.disconnect();

    if (mode === 'oxygen') {
      audio.playFlatline();
    } else {
      audio.playHeavySeal();
    }

    const existing = document.getElementById('survival-gameover-overlay');
    if (existing) existing.remove();

    const isPurge = mode === 'purge';
    const headline = isPurge
      ? 'PURGA TÉRMICA CONCLUÍDA // CONTENÇÃO TOTAL DO SETOR 04'
      : 'ÓBITO CONFIRMADO POR HIPÓXIA // DRA. AMANDA S. // SETOR 04 SELADO';

    const reportText = isPurge
      ? [
          'RELATÓRIO AUTOMÁTICO // VANCE BIOTECH — SETOR SUBTERRÂNEO 04',
          '----------------------------------------------------------------',
          'STATUS DO POÇO DE SAÍDA : SELAMENTO TÉRMICO CONCLUÍDO (100%)',
          'SINAL CLANDESTINO       : ENCERRADO (/dev/ttyS4 OFFLINE)',
          'PROTOCOLO DE CONTENÇÃO  : EXECUTADO SOB ORDEM DE DR. J. VANCE',
          'CONDIÇÃO DOS OCUPANTES  : SEM RESPOSTA',
        ].join('\n')
      : [
          'RELATÓRIO BIOMÉTRICO // VANCE BIOTECH — SETOR SUBTERRÂNEO 04',
          '----------------------------------------------------------------',
          'NÍVEL DE OXIGÊNIO (O₂)  : 0.0% [ESGOTAMENTO TOTAL]',
          'ATIVIDADE CARDÍACA      : 0 BPM [LINHA PLANA]',
          'IDENTIFICAÇÃO           : DRA. AMANDA SALLES (CRACHÁ S-04)',
          'STATUS DO SETOR         : SELADO PERMANENTEMENTE',
        ].join('\n');

    const cp = this.survival.actCheckpoint || {
      act: 1,
      level: 1,
      secondsRemaining: OXYGEN_INITIAL_SEC,
      timerMode: 'oxygen',
    };

    const overlay = document.createElement('div');
    overlay.id = 'survival-gameover-overlay';
    overlay.className = 'survival-gameover-overlay';
    overlay.setAttribute('role', 'alertdialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="gameover-card">
        <div class="gameover-eyebrow">VANCE_OS // RELATÓRIO DE INCIDENTE FATAL</div>
        <h2 class="gameover-title">${headline}</h2>
        <div class="gameover-report">${reportText}</div>
        <div class="gameover-actions">
          <button id="btn-gameover-checkpoint" class="gameover-btn primary" type="button">
            [ REINICIAR DO INÍCIO DO ATO ATUAL ]
          </button>
          <button id="btn-gameover-fullreset" class="gameover-btn danger" type="button">
            [ REINICIAR PROTOCOLO COMPLETO ]
          </button>
        </div>
        <div style="margin-top:10px; font-size:10.5px; color:#64748b;">
          Checkpoint disponível: Ato ${cp.act} (Fase ${String(cp.level).padStart(2, '0')} · ${Math.floor(cp.secondsRemaining / 60)}m ${String(cp.secondsRemaining % 60).padStart(2, '0')}s)
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('#btn-gameover-checkpoint')?.addEventListener('click', () => {
      this._restoreActCheckpoint();
    });

    overlay.querySelector('#btn-gameover-fullreset')?.addEventListener('click', () => {
      overlay.remove();
      this.resetProgress(true);
    });
  }

  async _restoreActCheckpoint() {
    const cp = this.survival.actCheckpoint || {
      act: 1,
      level: 1,
      secondsRemaining: OXYGEN_INITIAL_SEC,
      timerMode: 'oxygen',
    };

    audio.stopSurvivalAudio();
    document.getElementById('survival-gameover-overlay')?.remove();
    document.body.classList.remove('hypoxia-low', 'hypoxia-critical', 'purge-warn', 'purge-critical');

    this.isGameOver = false;
    this.wm.lockAllWindows(false);
    this.terminal.reconnect();

    this.survival.timerMode = cp.timerMode === 'purge' ? 'purge' : 'oxygen';
    this.survival.secondsRemaining = Math.max(
      120,
      Math.min(OXYGEN_MAX_POOL_SEC, cp.secondsRemaining || OXYGEN_INITIAL_SEC)
    );
    this._persistSurvivalState();
    this._syncSurvivalToCloud(true);

    // Tenta sincronizar o recuo de fase no Firestore; caso as rules antigas bloqueiem, mantém a fase atual do servidor com o tempo restaurado
    let targetLevel = cp.level;
    if (targetLevel < this.currentLevel) {
      try {
        await restoreRemoteActCheckpoint(targetLevel);
      } catch {
        targetLevel = this.currentLevel;
      }
    }

    audio.startAmbientDrone();
    this._startSurvivalTimer();
    this.terminal.addMessage(
      `[CHECKPOINT RESTAURADO] Sessão retomada no Ato ${cp.act} (Fase ${String(targetLevel).padStart(2, '0')}). Reserva restaurada.`,
      'system'
    );
    this.loadLevel(targetLevel);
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
