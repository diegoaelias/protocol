/**
 * PROTOCOLO AMANDA — Ato III: "O Cerco e a Sabotagem" (Fases 21–30)
 * Com o backup em 100%, Julian Vance detecta a invasão e bloqueia o VanceOS.
 * REGRA NARRATIVA: Amanda permanece estritamente narrativa; todas as pistas técnicas
 * estão nos dumps de erro, e-mails, chats, manuais e logs do VanceOS.
 */

import { audio } from '../audio.js';

// ============================================================================
// DEFINIÇÃO DAS 10 FASES DO ATO III (Fases 21–30)
// ============================================================================
export const ACT3_LEVELS = [
  {
    id: 21,
    act: 3,
    title: 'Kernel Panic',
    appHint: 'kernel-panic',
    answers: ['OVERRIDE'],
    introMessage:
      'O backup bateu 100%, mas o Julian detectou a transferência! Ele derrubou o VanceOS inteiro com uma tela vermelha de bloqueio. Só consegui ler a linha "kernel_panic.dump" antes da tela travar — veja se há algum token de desvio de emergência registrado pelo sistema.',
    hints: [
      'Leia a linha de erro em destaque no kernel_panic.dump exibido sobre a área de trabalho.',
      'O dump indica DIAGNOSTIC_TOKEN_SENT_TO_DEVTOOLS_CONSOLE — verifique os avisos do Console.',
      'A palavra de desvio registrada no aviso do Console é a chave para derrubar o bloqueio vermelho.',
    ],
    successMessage:
      'OVERRIDE aceito! O bloqueio vermelho caiu e o VanceOS voltou a responder! Mas o Julian ativou o rastreamento interno — chegou um e-mail suspeito (Rastreio.eml) no V-Mail com um anexo que não consigo abrir.',
    onEnter(engine) {
      // Emite console.warn real no DevTools do navegador (F12)
      console.warn(
        '%c[VANCE_OS // KERNEL_PANIC.DUMP] %cDIAGNOSTIC_TOKEN: OVERRIDE',
        'background:#7f1d1d;color:#fecaca;font-weight:bold;padding:4px 8px;border:1px solid #ef4444;',
        'background:#050505;color:#fde047;font-weight:bold;padding:4px 8px;font-size:13px;'
      );
      engine.diagnostics?.log('[WARN] kernel_panic.dump -> DIAGNOSTIC_TOKEN: OVERRIDE', 'warn');

      // Sobreposição vermelha travando o desktop (mantém Terminal Amanda e Diagnóstico clicáveis!)
      const overlay = document.createElement('div');
      overlay.id = 'kernel-panic-overlay';
      overlay.className = 'kernel-panic-overlay';
      overlay.innerHTML = `
        <div class="kernel-panic-card">
          <div class="kernel-panic-title">⛔ VANCE_OS // KERNEL_PANIC.DUMP</div>
          <pre class="kernel-panic-dump">FATAL_LOCKDOWN: INTRUSION_DETECTED_AT_SECTOR_04
SUPERVISOR_OVERRIDE: DR. JULIAN VANCE
DESKTOP_UI: SUSPENDED (BACKUP_EXFILTRATION_100%)
STATUS: DIAGNOSTIC_TOKEN_SENT_TO_DEVTOOLS_CONSOLE
AWAITING_EMERGENCY_BYPASS_KEY...</pre>
        </div>
      `;
      document.getElementById('vance-desktop')?.appendChild(overlay);
      engine.addLevelTempNode(overlay);
      audio.playGlitchStatic(220);
    },
  },
  {
    id: 22,
    act: 3,
    title: 'Anexo Evasivo',
    appHint: 'vmail',
    answers: ['VIGILANCIA', 'VIGILÂNCIA'],
    introMessage:
      'Recebi o e-mail Rastreio.eml na pasta "Cerco S-04" do V-Mail, mas toda vez que tento clicar no botão do anexo ele foge de mim! Talvez o pessoal de TI já tenha registrado esse defeito no V-Chat.',
    hints: [
      'Confira o ticket antigo de suporte no canal #suporte-ti-cerco do V-Chat.',
      'O ticket explica que o botão foge do mouse, mas responde à navegação por teclado.',
      'Use a tecla Tab até focar o botão do anexo em Rastreio.eml e pressione Enter.',
    ],
    successMessage:
      'VIGILÂNCIA... Ele ativou a vigilância ativa sobre a minha cela! Abri o feed da câmera no canal #cam-cela04 do V-Chat, mas toda vez que eu tento escrever, a câmera corta a transmissão enquanto você está olhando para esta tela.',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'cerco-s04',
        mailId: 'mail-rastreio-22',
        recreate: true,
      });
    },
  },
  {
    id: 23,
    act: 3,
    title: 'Câmera da Cela',
    appHint: 'vchat',
    answers: ['PONTO CEGO', 'PONTOCEGO'],
    introMessage:
      'A câmera da cela (#cam-cela04 no V-Chat) bloqueia qualquer mensagem minha enquanto o terminal está ativo na sua frente. Veja se existe alguma especificação dessa câmera no V-Docs (Spec_Cam.pdf) para descobrirmos como fazê-la pausar a captura.',
    hints: [
      'Abra Spec_Cam.pdf no V-Docs para ler como o sensor de presença da câmera funciona.',
      'De acordo com o manual, o sensor suspende a captura após 5 segundos sem foco na janela.',
      'Troque para outra aba do navegador por pelo menos 5 segundos e depois volte para ler a mensagem em #cam-cela04.',
    ],
    successMessage:
      'PONTO CEGO! Consegui sair do alcance da lente! Agora preciso cortar os cabos de redundância que travam o reset de fábrica — abri a planta Planta_S04.svg no V-Docs, mas a galeria de cabos sumiu do mapa. Veja o e-mail da Engenharia no V-Mail.',
    onEnter(engine) {
      engine.wm.launchApp('vchat', { channel: 'cam-cela04', recreate: true });
    },
  },
  {
    id: 24,
    act: 3,
    title: 'Cabos de Redundância',
    appHint: 'vdocs',
    answers: ['DUTO 09', 'DUTO09'],
    introMessage:
      'Preciso saber por onde passam os cabos de redundância na Planta_S04.svg no V-Docs, mas tem uma parede sólida cobrindo toda a galeria no desenho. Confira o e-mail da Engenharia no V-Mail para saber o que colocaram por cima.',
    hints: [
      'Leia o e-mail da Engenharia na pasta "Cerco S-04" do V-Mail.',
      'A Engenharia informa que cobriu a galeria com uma camada div.parede-falsa sobre a Planta_S04.svg.',
      'Remova ou oculte a camada div.parede-falsa no Inspetor para revelar o número do duto.',
    ],
    successMessage:
      'DUTO 09! Encontrei a caixa de junção dos cabos! Mas o núcleo de energia jogou uma interferência pesada no Osciloscópio do LabSys. Preciso estabilizar a onda portadora — veja o manual Calibracao.doc no V-Docs.',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'planta-s04', recreate: true });
    },
  },
  {
    id: 25,
    act: 3,
    title: 'Portadora do Núcleo',
    appHint: 'labsys-osciloscopio',
    answers: ['FREQUENCIA', 'FREQUÊNCIA'],
    introMessage:
      'O Osciloscópio do LabSys está todo distorcido pela interferência do núcleo. Preciso da palavra estabilizada na portadora limpa para sincronizar o pulso de sabotagem. Veja se o manual Calibracao.doc no V-Docs informa a frequência exata.',
    hints: [
      'Abra Calibracao.doc no V-Docs para conferir a frequência exata da portadora limpa do núcleo.',
      'Ajuste o seletor de frequência no Osciloscópio (LabSys) exatamente para o valor indicado no manual.',
      'Quando a onda estabilizar em verde na frequência correta, a palavra-chave aparecerá nítida na tela.',
    ],
    successMessage:
      'FREQUÊNCIA travada! O sinal do núcleo estabilizou! Agora abri o arquivo Reset_Config.sys no V-Docs para preparar o reset de fábrica, mas o sistema recusou minha conta dizendo que exige privilégio de diretoria.',
    onEnter(engine) {
      engine.wm.launchApp('labsys-osciloscopio', { recreate: true });
    },
  },
  {
    id: 26,
    act: 3,
    title: 'Privilégio de Diretoria',
    appHint: 'vdocs',
    answers: ['DIRETORIA'],
    introMessage:
      'O arquivo Reset_Config.sys no V-Docs bloqueou o acesso dizendo que minha credencial atual é apenas de analista e exige nível de diretoria. Veja se algum programador comentou no V-Chat como o VanceOS verifica esse cargo.',
    hints: [
      'Confira o canal #dev-nucleo no V-Chat para ver onde o VanceOS guarda a chave de permissão do usuário.',
      'O programador explica que o sistema lê a chave cargo_usuario no armazenamento local do navegador.',
      'Altere cargo_usuario de "analista" para "diretor" (via DevTools ou aba LocalStorage do Diagnóstico) para destravar Reset_Config.sys.',
    ],
    successMessage:
      'DIRETORIA liberada! O Reset_Config.sys aceitou a elevação de privilégio! Mas o sistema embaralhou todos os registros de auditoria no canal #logs-misturados do V-Chat. Preciso colocar os 4 eventos na ordem certa para validar a linha do tempo.',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'reset-config-sys', recreate: true });
    },
  },
  {
    id: 27,
    act: 3,
    title: 'Cronologia Embaralhada',
    appHint: 'vchat',
    answers: ['MADRUGADA'],
    introMessage:
      'Os registros em #logs-misturados no V-Chat ficaram fora de ordem depois do blecaute. Veja o e-mail Cronologia no V-Mail com os horários reais e organize os 4 blocos do mais cedo para o mais tarde.',
    hints: [
      'Leia o e-mail "Cronologia" na pasta "Cerco S-04" do V-Mail para conferir a sequência exata dos 4 horários.',
      'Volte ao canal #logs-misturados no V-Chat e arraste os blocos (ou use os botões ↑/↓) na ordem: 02:10 → 02:45 → 03:15 → 03:33.',
      'Assim que os 4 blocos estiverem na ordem cronológica correta, a chave de validação aparecerá.',
    ],
    successMessage:
      'MADRUGADA confirmada! Espera — disparou um alerta de rastreamento de IP no V-Mail (Alerta_IP)! O Julian está triangulando a sua conexão agora mesmo! Veja o Protocolo_Rede.txt no V-Docs para descobrir como abortar o rastreio!',
    onEnter(engine) {
      engine.wm.launchApp('vchat', { channel: 'logs-misturados', recreate: true });
    },
  },
  {
    id: 28,
    act: 3,
    title: 'Triangulação de IP',
    appHint: 'vmail',
    answers: ['FANTASMA'],
    introMessage:
      'O Alerta_IP no V-Mail está triangulando o seu endereço de rede! Se ele fechar o rastreio, vai derrubar nossa porta serial de vez. Confira o Protocolo_Rede.txt no V-Docs para saber como despistar o rastreador!',
    hints: [
      'Leia Protocolo_Rede.txt no V-Docs para ver em qual estado de rede o rastreador aborta a triangulação.',
      'Desconecte a rede (modo Offline no DevTools > Network ou clique no ícone de rede na barra superior/inferior do VanceOS).',
      'Assim que o cliente entrar em modo offline, o rastreador aborta e libera a chave de camuflagem.',
    ],
    successMessage:
      'FANTASMA ativado! O rastreador perdeu seu sinal! Você já pode religar a rede se quiser. Acabei de receber um e-mail urgente do Tiago (Tiago_Emergencia.eml) no V-Mail, mas ele escreveu uma palavra cifrada que não consigo decifrar sozinha.',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'cerco-s04',
        mailId: 'mail-alerta-ip-28',
        recreate: true,
      });
    },
  },
  {
    id: 29,
    act: 3,
    title: 'Cifra do Tiago',
    appHint: 'vmail',
    answers: ['TRAICAO', 'TRAIÇÃO'],
    introMessage:
      'O Tiago mandou o e-mail Tiago_Emergencia.eml no V-Mail com o aviso cifrado "WUDLFDR". Ele sempre usava uma cifra própria nas nossas conversas antigas — confira o histórico "Amanda & Tiago (Cifra)" no V-Chat para lembrar a regra.',
    hints: [
      'Veja a conversa "Amanda & Tiago (Cifra)" no V-Chat para lembrar quantas letras o Tiago recua no alfabeto.',
      'Aplique a cifra de César (-3 letras) em cada letra de WUDLFDR: W→T, U→R, D→A, L→I, F→C, D→A, R→O.',
      'A palavra decifrada revela o que o Tiago descobriu dentro da diretoria.',
    ],
    successMessage:
      'TRAIÇÃO... Alguém da própria equipe entregou meu esconderijo ao Julian! Não temos mais tempo: abri o painel de Disjuntores no LabSys para derrubar o bloqueio físico, mas os botões gráficos estão completamente travados. Veja o hardware_api.log!',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'cerco-s04',
        mailId: 'mail-tiago-emergencia-29',
        recreate: true,
      });
    },
  },
  {
    id: 30,
    act: 3,
    title: 'Barramento Travado',
    appHint: 'labsys-disjuntores',
    answers: ['BARRAMENTO'],
    introMessage:
      'O painel de Disjuntores do LabSys travou todos os botões na tela! Sem reiniciar o barramento principal, o reset de fábrica não consegue iniciar. Dê uma olhada no hardware_api.log no V-Docs ou no Explorador para ver se existe um comando de emergência.',
    hints: [
      'Abra hardware_api.log no V-Docs ou no Explorador de Arquivos.',
      'O log expõe a função de emergência window.reiniciarBarramento() para ser executada via Console.',
      'Execute reiniciarBarramento() no Console do navegador (F12) ou no Console do painel Diagnóstico.',
    ],
    successMessage:
      'BARRAMENTO reiniciado!! As luzes de emergência do Setor 04 acenderam e o Reset de Fábrica entrou em execução! Conseguimos furar o cerco do Julian — você completou o Ato III!',
    onEnter(engine) {
      engine.wm.launchApp('labsys-disjuntores', { recreate: true });
    },
  },
];

// ============================================================================
// REGISTRO DOS APPS, E-MAILS, CHATS, DOCUMENTOS E LOGS DO ATO III
// ============================================================================
export function registerAct3Extensions(engine) {
  const { wm, terminal, diagnostics } = engine;

  if (!engine.appExtensions) {
    engine.appExtensions = {
      mailFolders: [],
      chatChannels: [],
      docItems: [],
      explorerItems: [],
    };
  }

  // --------------------------------------------------------------------------
  // LABSYS SUB-APP 1: OSCILOSCÓPIO (FASE 25 -> 432 Hz -> FREQUENCIA)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-osciloscopio', () => {
    const TARGET_HZ = 432;
    let currentHz = 285;
    let rafId = null;
    let oscNode = null;
    let oscGain = null;
    let soundOn = false;

    const win = wm.createWindow({
      id: 'labsys-osciloscopio',
      title: 'LabSys — Osciloscópio do Núcleo',
      icon: '〰',
      width: 560,
      height: 395,
      content: `
        <div class="app-main" style="padding:14px; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-family:var(--font-mono); font-size:11px;">
            <span>PORTADORA DO NÚCLEO // CALIBRAÇÃO MANUAL</span>
            <span id="osc-status-pill" style="color:#f87171; font-weight:700;">FORA DE SINTONIA (285 Hz)</span>
          </div>

          <div class="imaging-canvas-frame" style="padding:6px;">
            <canvas id="osc-canvas" width="500" height="175" style="width:100%; height:auto; display:block;"></canvas>
          </div>

          <div class="slider-panel" style="width:100%;">
            <div class="slider-group">
              <div class="slider-head">
                <span>FREQUÊNCIA DE SINTONIA</span>
                <span id="osc-hz-val" style="color:#38bdf8; font-weight:700;">285 Hz</span>
              </div>
              <input id="osc-hz-slider" type="range" min="200" max="600" step="1" value="285" />
            </div>
            <div style="display:flex; gap:8px; align-items:center; justify-content:space-between; flex-wrap:wrap;">
              <button class="app-btn phosphor" id="osc-audio-btn" type="button">🔊 Ativar Áudio da Portadora</button>
              <span style="font-size:10.5px; color:var(--os-text-muted);">Consulte Calibracao.doc no V-Docs para a frequência exata.</span>
            </div>
          </div>
        </div>
      `,
    });

    const canvas = win.contentEl.querySelector('#osc-canvas');
    const ctx = canvas.getContext('2d');
    const slider = win.contentEl.querySelector('#osc-hz-slider');
    const hzVal = win.contentEl.querySelector('#osc-hz-val');
    const statusPill = win.contentEl.querySelector('#osc-status-pill');
    const audioBtn = win.contentEl.querySelector('#osc-audio-btn');

    const stopSound = () => {
      if (oscNode) {
        try {
          oscNode.stop();
          oscNode.disconnect();
          oscGain?.disconnect();
        } catch {}
        oscNode = null;
        oscGain = null;
      }
      soundOn = false;
    };

    const startSound = () => {
      const actx = audio.init();
      if (!actx) return;
      stopSound();
      oscNode = actx.createOscillator();
      oscGain = actx.createGain();
      oscNode.type = 'sine';
      oscNode.frequency.value = currentHz;
      oscGain.gain.value = 0.06;
      oscNode.connect(oscGain);
      oscGain.connect(audio.masterGain);
      oscNode.start();
      soundOn = true;
    };

    audioBtn?.addEventListener('click', () => {
      if (soundOn) {
        stopSound();
        audioBtn.textContent = '🔊 Ativar Áudio da Portadora';
      } else {
        startSound();
        audioBtn.textContent = '🔇 Silenciar Portadora';
      }
    });

    slider?.addEventListener('input', () => {
      currentHz = Number(slider.value);
      hzVal.textContent = `${currentHz} Hz`;
      if (oscNode && audio.ctx) {
        oscNode.frequency.setTargetAtTime(currentHz, audio.ctx.currentTime, 0.03);
      }

      const diff = Math.abs(currentHz - TARGET_HZ);
      if (diff === 0) {
        statusPill.textContent = 'SINTONIA EXATA — 432 Hz TRAVADA!';
        statusPill.style.color = '#4ade80';
        audio.playSuccessChime();
        terminal.reactOnce(
          'l25-432-locked',
          'A onda estabilizou completamente! Dá pra ler a palavra gravada na portadora limpa!'
        );
      } else if (diff <= 15) {
        statusPill.textContent = `QUASE LÁ (${currentHz} Hz)`;
        statusPill.style.color = '#fbbf24';
      } else {
        statusPill.textContent = `FORA DE SINTONIA (${currentHz} Hz)`;
        statusPill.style.color = '#f87171';
      }
    });

    let phase = 0;
    const renderWave = () => {
      if (!document.body.contains(canvas)) {
        stopSound();
        return;
      }
      phase += 0.09;
      const W = canvas.width;
      const H = canvas.height;
      const diff = Math.abs(currentHz - TARGET_HZ);
      const locked = diff <= 2;
      const noise = locked ? 0 : Math.min(48, diff * 0.42);

      ctx.fillStyle = '#040906';
      ctx.fillRect(0, 0, W, H);

      // Grade do osciloscópio
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 25) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Onda senoidal
      ctx.strokeStyle = locked ? '#4ade80' : '#f59e0b';
      ctx.lineWidth = locked ? 2.5 : 1.8;
      ctx.beginPath();
      const freqVisual = currentHz / 110;
      for (let x = 0; x < W; x++) {
        const y =
          H / 2 +
          Math.sin(x * 0.03 * freqVisual + phase) * (locked ? 34 : 46) +
          (Math.random() - 0.5) * noise;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Palavra estabilizada quando em 432 Hz (±2 Hz)
      if (diff <= 4) {
        ctx.save();
        ctx.globalAlpha = diff === 0 ? 1 : 0.65;
        ctx.fillStyle = 'rgba(4, 12, 8, 0.82)';
        ctx.fillRect(W / 2 - 145, H / 2 - 28, 290, 56);
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.strokeRect(W / 2 - 145, H / 2 - 28, 290, 56);
        ctx.fillStyle = '#86efac';
        ctx.font = 'bold 28px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FREQUENCIA', W / 2, H / 2 + 2);
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderWave);
    };

    rafId = requestAnimationFrame(renderWave);

    const cleanupOsc = () => {
      cancelAnimationFrame(rafId);
      stopSound();
    };
    engine.addLevelCleanup(cleanupOsc);
    win.onClose = cleanupOsc;

    return win;
  });

  // --------------------------------------------------------------------------
  // LABSYS SUB-APP 2: DISJUNTORES (FASE 30 -> window.reiniciarBarramento())
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-disjuntores', () => {
    const win = wm.createWindow({
      id: 'labsys-disjuntores',
      title: 'LabSys — Painel de Disjuntores',
      icon: '⚡',
      width: 540,
      height: 350,
      content: `
        <div class="app-main" style="padding:16px; gap:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-family:var(--font-mono); font-size:11.5px;">
            <span>BARRAMENTO ELÉTRICO — SETOR 04</span>
            <span id="disj-status" style="color:#f87171; font-weight:700;">UI TRAVADA // FALHA DE CONTROLE</span>
          </div>

          <div class="breaker-grid">
            <button class="breaker-btn" disabled type="button">⚡ DISJUNTOR A [TRAVADO]</button>
            <button class="breaker-btn" disabled type="button">⚡ DISJUNTOR B [TRAVADO]</button>
            <button class="breaker-btn" disabled type="button">⚡ BARRAMENTO PRINCIPAL [TRAVADO]</button>
          </div>

          <div id="disj-result-slot" class="log-viewer-box" style="font-size:11.5px;">
            [ERR] Interface gráfica sem resposta ao toque/clique.<br/>
            Consulte <strong>hardware_api.log</strong> para acionamento direto de emergência.
          </div>
        </div>
      `,
    });

    const statusEl = win.contentEl.querySelector('#disj-status');
    const slotEl = win.contentEl.querySelector('#disj-result-slot');
    const btns = win.contentEl.querySelectorAll('.breaker-btn');

    window.reiniciarBarramento = () => {
      audio.playHydraulicPiston();
      if (statusEl) {
        statusEl.textContent = 'BARRAMENTO REINICIADO // ONLINE';
        statusEl.style.color = '#4ade80';
      }
      btns.forEach((b) => {
        b.classList.add('online');
        b.textContent = b.textContent.replace('[TRAVADO]', '[ATIVO]');
      });
      if (slotEl) {
        slotEl.innerHTML = `
          <div style="color:#4ade80; font-weight:700; font-size:13px;">
            ✓ API DE EMERGÊNCIA EXECUTADA COM SUCESSO<br/>
            CHAVE DE CONFIRMAÇÃO DO DISJUNTOR: BARRAMENTO
          </div>
        `;
      }
      console.log(
        '%c[hardware_api] reiniciarBarramento() executado! Chave: BARRAMENTO',
        'color:#4ade80;background:#050505;font-weight:bold;padding:4px 8px;'
      );
      diagnostics.log('[API] window.reiniciarBarramento() -> Chave: BARRAMENTO', 'success');
      terminal.reactOnce(
        'l30-barramento',
        'O barramento elétrico voltou!! A chave de confirmação apareceu ali no painel!'
      );
      return 'BARRAMENTO_OK // CHAVE: BARRAMENTO';
    };

    engine.addLevelCleanup(() => {
      delete window.reiniciarBarramento;
    });

    return win;
  });

  // --------------------------------------------------------------------------
  // V-DOCS: Manuais, Plantas e Logs do Ato III (Fases 23, 24, 25, 26, 28, 30)
  // --------------------------------------------------------------------------
  engine.appExtensions.docItems.push(
    // FASE 23 (Pista diegética): Spec_Cam.pdf
    {
      id: 'spec-cam-pdf',
      label: 'Spec_Cam.pdf',
      pathName: 'Spec_Cam.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Spec_Cam.pdf — Câmera de Monitoramento CAM-04</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Especificação de Hardware // Segurança Subterrânea
              </div>
            </div>
            <span class="vdoc-doc-stamp">MANUAL CAM</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[MODELO: VANCE-OPTIC CAM-04]

1. Bloqueio de Chat: Enquanto a janela do operador estiver ativa e em foco,
   qualquer texto clandestino no canal #cam-cela04 é apagado em tempo real.

2. Economia de Energia / Modo Ocioso:
   <span class="log-warn">O sensor suspende a captura após 5 segundos sem foco na janela (visibilitychange).</span>

3. Ao retornar o foco após a suspensão, a transmissão acumulada no buffer
   fica visível no canal #cam-cela04.</div>
        `;
      },
    },

    // FASE 24: Planta_S04.svg (div.parede-falsa z-index:10 -> DUTO 09)
    {
      id: 'planta-s04',
      label: 'Planta_S04.svg',
      pathName: 'Planta_S04.svg',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Planta_S04.svg — Galeria de Cabos de Redundância</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Engenharia Estrutural // Subsolo 04
              </div>
            </div>
            <span class="vdoc-doc-stamp">PLANTA SVG</span>
          </div>

          <div class="blueprint-s04-wrap">
            <div class="blueprint-s04-room">
              <div class="blueprint-cables-layer" id="galeria-cabos-real" style="z-index: 1;">
                <div style="font-size:11px; color:#4ade80; letter-spacing:0.12em;">[ GALERIA DE CABOS DE REDUNDÂNCIA ]</div>
                <div style="font-size:24px; font-weight:700; color:#ecfdf5; letter-spacing:0.18em; margin:4px 0;">DUTO 09</div>
                <div style="font-size:11px; color:#94a3b8;">Conexão direta: Sala Branca → Painel de Reset</div>
              </div>

              <div class="parede-falsa" id="parede-falsa-s04" style="z-index: 10;">
                <div style="font-weight:700; letter-spacing:0.1em; color:#cbd5e1;">PAREDE DE CONCRETO — SEM PASSAGEM</div>
                <div style="font-size:11px; color:#94a3b8; margin-top:4px;">Camada estrutural (div.parede-falsa · z-index: 10)</div>
              </div>
            </div>
          </div>
        `;
      },
    },

    // FASE 25 (Pista diegética): Calibracao.doc
    {
      id: 'calibracao-doc',
      label: 'Calibracao.doc',
      pathName: 'Calibracao.doc',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Calibracao.doc — Osciloscópio do Núcleo</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Manual Técnico LabSys // Subsolo 04
              </div>
            </div>
            <span class="vdoc-doc-stamp">LABSYS</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[CALIBRAÇÃO DE ONDA PORTADORA]

• Em caso de interferência no módulo Osciloscópio (LabSys), ajuste o seletor
  de frequência manualmente.

• <span class="log-warn">A portadora limpa do núcleo opera exatamente em 432 Hz.</span>

• Ao atingir 432 Hz, a interferência se anula e o identificador da portadora
  aparece estabilizado no visor.</div>
        `;
      },
    },

    // FASE 26: Reset_Config.sys (localStorage cargo_usuario -> diretor -> DIRETORIA)
    {
      id: 'reset-config-sys',
      label: 'Reset_Config.sys',
      pathName: 'Reset_Config.sys',
      render(paper) {
        if (localStorage.getItem('cargo_usuario') !== 'diretor') {
          localStorage.setItem('cargo_usuario', 'analista');
        }

        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Reset_Config.sys — Módulo de Reset de Fábrica</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Validação de Privilégio // VanceOS Kernel
              </div>
            </div>
            <span class="vdoc-doc-stamp" id="reset-cfg-stamp">BLOQUEADO</span>
          </div>

          <div class="log-viewer-box" id="reset-cfg-box" style="line-height:1.75;"></div>
        `;

        const stamp = paper.querySelector('#reset-cfg-stamp');
        const box = paper.querySelector('#reset-cfg-box');

        const checkRole = () => {
          const role = (localStorage.getItem('cargo_usuario') || 'analista').trim().toLowerCase();
          if (role === 'diretor') {
            if (stamp) {
              stamp.textContent = 'AUTORIZADO';
              stamp.style.color = '#4ade80';
            }
            if (box) {
              box.innerHTML = `
                <div style="color:#4ade80; font-weight:700;">[ACESSO DE DIRETORIA VALIDADO]</div>
                <div>cargo_usuario = "diretor"</div>
                <div style="margin-top:10px; font-size:15px; color:#bbf7d0; font-weight:700;">
                  CHAVE DE CONFIGURAÇÃO LIBERADA: DIRETORIA
                </div>
              `;
            }
            terminal.reactOnce(
              'l26-diretor',
              'O Reset_Config.sys liberou o acesso de diretoria! Mande a chave no terminal!'
            );
          } else {
            if (box) {
              box.innerHTML = `
                <div style="color:#f87171; font-weight:700;">⛔ ACESSO NEGADO — PRIVILÉGIO INSUFICIENTE</div>
                <div>Credencial atual (<code>cargo_usuario</code>): <strong>${role}</strong></div>
                <div>Credencial exigida: <strong>diretor</strong></div>
              `;
            }
          }
        };

        checkRole();
        engine.addLevelInterval(checkRole, 400);
        engine.addLevelListener(window, 'storage', checkRole);
      },
    },

    // FASE 28 (Pista diegética): Protocolo_Rede.txt
    {
      id: 'protocolo-rede-txt',
      label: 'Protocolo_Rede.txt',
      pathName: 'Protocolo_Rede.txt',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Protocolo_Rede.txt — Contrainteligência de Rede</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Segurança de Perímetro // Setor 04
              </div>
            </div>
            <span class="vdoc-doc-stamp">REDE</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[SISTEMA DE TRIANGULAÇÃO DE IP — ALERTA_IP]

1. Enquanto o terminal permanecer online, o rastreador mantém o ping ativo
   sobre o endereço remoto do operador.

2. <span class="log-warn">O rastreador aborta a triangulação se o cliente entrar em estado offline.</span>

3. Ative o modo Offline no DevTools (aba Network) ou clique no botão de rede
   do VanceOS para cortar a triangulação e gerar o código de evasão.</div>
        `;
      },
    },

    // FASE 30 (Pista diegética): hardware_api.log
    {
      id: 'hardware-api-log',
      label: 'hardware_api.log',
      pathName: 'hardware_api.log',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">hardware_api.log — Controlador de Disjuntores</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                /var/log/labsys/hardware_api.log
              </div>
            </div>
            <span class="vdoc-doc-stamp">API LOG</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[03:34:10] [PWR] Painel gráfico Disjuntores (LabSys) travado por sobrecarga.
[03:34:11] [PWR] Fallback de emergência carregado no escopo global do navegador.
<span class="log-warn">[03:34:12] API_EXPOSED: window.reiniciarBarramento() disponível via console em caso de falha de UI.</span>
[03:34:13] [INFO] Execute window.reiniciarBarramento() no Console (F12 ou Diagnóstico).</div>
        `;
      },
    }
  );

  // --------------------------------------------------------------------------
  // V-MAIL: Pasta "Cerco S-04" (Fases 22, 24, 27, 28, 29)
  // --------------------------------------------------------------------------
  engine.appExtensions.mailFolders.push({
    id: 'cerco-s04',
    label: 'Cerco S-04',
    badgeClass: 'alert',
    mails: [
      // FASE 22: Rastreio.eml (Botão foge do mouse, funciona com Tab + Enter -> VIGILANCIA)
      {
        id: 'mail-rastreio-22',
        sender: 'Sistema Anti-Intrusão <sec@vancebiotech.corp>',
        subject: 'Rastreio.eml — Relatório de Monitoramento Ativo',
        date: '19/04 03:34',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Rastreio.eml — Relatório de Monitoramento Ativo</div>
              <div class="vmail-headers">
                <span>De: Sistema Anti-Intrusão &lt;sec@vancebiotech.corp&gt;</span>
                <span>Anexo: status_vigilancia.dat (Proteção Anti-Bot Ativa)</span>
              </div>
            </div>
            <div class="vmail-body">O anexo de rastreamento está protegido contra cliques automáticos.</div>

            <div class="evasive-arena" id="rastreio-arena">
              <button id="btn-anexo-evasivo" class="evasive-attach-btn" type="button">
                📎 Abrir Anexo (status_vigilancia.dat)
              </button>
            </div>
            <div id="rastreio-result" style="margin-top:10px;"></div>
          `;

          const arena = readerEl.querySelector('#rastreio-arena');
          const btn = readerEl.querySelector('#btn-anexo-evasivo');
          const result = readerEl.querySelector('#rastreio-result');
          let opened = false;

          const dodge = () => {
            if (opened) return;
            const maxX = Math.max(12, arena.clientWidth - btn.offsetWidth - 12);
            const maxY = Math.max(12, arena.clientHeight - btn.offsetHeight - 12);
            btn.style.transform = 'none';
            btn.style.left = `${8 + Math.floor(Math.random() * maxX)}px`;
            btn.style.top = `${8 + Math.floor(Math.random() * maxY)}px`;
            audio.playKeyClick(-120);
          };

          const openAttachment = () => {
            if (opened) return;
            opened = true;
            btn.classList.add('unlocked');
            btn.textContent = '✓ ANEXO ABERTO VIA TECLADO';
            audio.playSuccessChime();
            result.innerHTML = `
              <div class="log-viewer-box" style="color:#4ade80; font-weight:700;">
                [ANEXO DESBLOQUEADO] MODO ATIVO NA CELA 04: VIGILANCIA
              </div>
            `;
            terminal.reactOnce(
              'l22-vigilancia',
              'Você conseguiu abrir o anexo sem o mouse! Olha a palavra que apareceu ali!'
            );
          };

          const onMouseOver = () => dodge();
          const onMouseDown = (e) => {
            if (!opened && e.detail > 0) {
              e.preventDefault();
              dodge();
            }
          };
          const onClick = (e) => {
            if (e.detail === 0) openAttachment();
            else dodge();
          };

          btn.addEventListener('mouseover', onMouseOver);
          btn.addEventListener('mousedown', onMouseDown);
          btn.addEventListener('click', onClick);

          engine.addLevelCleanup(() => {
            btn.removeEventListener('mouseover', onMouseOver);
            btn.removeEventListener('mousedown', onMouseDown);
            btn.removeEventListener('click', onClick);
          });
        },
      },

      // FASE 24 (Pista diegética): Engenharia
      {
        id: 'mail-engenharia-24',
        sender: 'Engenharia Estrutural <engenharia@vancebiotech.corp>',
        subject: 'Engenharia // Ocultação de Cabos em Planta_S04.svg',
        date: '19/04 03:35',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Engenharia // Ocultação de Cabos em Planta_S04.svg</div>
              <div class="vmail-headers">
                <span>De: Engenharia Estrutural &lt;engenharia@vancebiotech.corp&gt;</span>
                <span>Para: Segurança S-04</span>
              </div>
            </div>
            <div class="vmail-body">Conforme solicitado pela diretoria:

Cobrimos a galeria de cabos em Planta_S04.svg com uma camada div.parede-falsa (z-index: 10) para impedir leitura rápida.

Para manutenção, basta deletar a div.parede-falsa no Inspetor de Elementos.</div>
          `;
        },
      },

      // FASE 27 (Pista diegética): Cronologia
      {
        id: 'mail-cronologia-27',
        sender: 'Auditoria de Eventos <cronologia@vancebiotech.corp>',
        subject: 'Cronologia // Horários Reais do Incidente S-04',
        date: '19/04 03:36',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Cronologia // Horários Reais do Incidente S-04</div>
              <div class="vmail-headers">
                <span>De: Auditoria de Eventos &lt;cronologia@vancebiotech.corp&gt;</span>
              </div>
            </div>
            <div class="vmail-body">Ordem cronológica oficial dos 4 eventos registrados em #logs-misturados:

1º) 02:10 — Corte da linha externa de comunicação
2º) 02:45 — Transferência do Sujeito S-07 para a Sala Branca
3º) 03:15 — Selamento manual do Setor 04 por Dr. Julian Vance
4º) 03:33 — Travamento do relógio e ativação do Protocolo Amanda</div>
          `;
        },
      },

      // FASE 28: Alerta_IP (offline -> FANTASMA)
      {
        id: 'mail-alerta-ip-28',
        sender: 'Firewall AEGIS <fw@aegis-sec.mil>',
        subject: 'Alerta_IP // Triangulação de Operador em Andamento',
        date: '19/04 03:37',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Alerta_IP // Triangulação de Operador em Andamento</div>
              <div class="vmail-headers">
                <span>De: Firewall AEGIS &lt;fw@aegis-sec.mil&gt;</span>
                <span>Status: <strong id="ip-track-status" style="color:#f87171;">ONLINE — RASTREANDO</strong></span>
              </div>
            </div>
            <div class="vmail-body">Rastreamento ativo sobre a conexão do operador remoto. Consulte Protocolo_Rede.txt no V-Docs para procedimentos de evasão.</div>
            <div id="ip-track-box" class="log-viewer-box" style="margin-top:10px; color:#f87171;">
              [PING] Triangulação em progresso... (Cliente online)
            </div>
          `;

          const statusEl = readerEl.querySelector('#ip-track-status');
          const boxEl = readerEl.querySelector('#ip-track-box');
          let evaded = false;

          const triggerOfflineEvade = () => {
            if (evaded) return;
            evaded = true;
            audio.playSuccessChime();
            if (statusEl) {
              statusEl.textContent = 'OFFLINE — TRIANGULAÇÃO ABORTADA';
              statusEl.style.color = '#4ade80';
            }
            if (boxEl) {
              boxEl.style.color = '#4ade80';
              boxEl.innerHTML = `
                <strong>[RASTREADOR DESPISTADO — MODO OFFLINE DETECTADO]</strong><br/>
                Código de camuflagem de rede: <strong>FANTASMA</strong>
              `;
            }
            terminal.reactOnce(
              'l28-offline',
              'Você cortou a rede a tempo! O rastreador abortou e liberou a chave de camuflagem!'
            );
          };

          // Escuta evento nativo offline do navegador (DevTools > Network > Offline)
          engine.addLevelListener(window, 'offline', triggerOfflineEvade);

          // Também observa o botão de rede integrado do VanceOS (wm.networkOnline)
          const pollNet = engine.addLevelInterval(() => {
            if (!navigator.onLine || wm.networkOnline === false) {
              triggerOfflineEvade();
            }
          }, 350);

          if (!navigator.onLine || wm.networkOnline === false) {
            triggerOfflineEvade();
          }
          void pollNet;
        },
      },

      // FASE 29: Tiago_Emergencia.eml (WUDLFDR -> César -3 -> TRAICAO)
      {
        id: 'mail-tiago-emergencia-29',
        sender: 'Tiago Mendes <t.mendes@vancebiotech.corp>',
        subject: 'Tiago_Emergencia.eml // Aviso Cifrado',
        date: '19/04 03:38',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Tiago_Emergencia.eml // Aviso Cifrado</div>
              <div class="vmail-headers">
                <span>De: Tiago Mendes &lt;t.mendes@vancebiotech.corp&gt;</span>
                <span>Para: Dra. Amanda Salles</span>
              </div>
            </div>
            <div class="vmail-body">Amanda,

Não posso escrever em aberto porque o filtro do Julian lê tudo. Descobri quem entregou sua localização no Setor 04. Use nossa cifra de sempre na palavra abaixo:</div>

            <div class="base64-block">
              <code style="font-size:20px; letter-spacing:0.22em;">WUDLFDR</code>
            </div>
          `;
        },
      },
    ],
  });

  // --------------------------------------------------------------------------
  // V-CHAT: Canais do Ato III (#suporte-ti-cerco, #cam-cela04, #dev-nucleo, #logs-misturados, #amanda-tiago-cifra)
  // --------------------------------------------------------------------------
  engine.appExtensions.chatChannels.push(
    // FASE 22 (Pista diegética): #suporte-ti-cerco
    {
      id: 'suporte-ti-cerco',
      label: '# suporte-ti (Ticket)',
      badge: 'TI',
      title: '# suporte-ti — Ticket #884 (Botão Anti-Bot)',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Ticket #884 — Suporte TI</span><span class="chat-time">18/04</span></div>
            <div class="chat-text">Relato resolvido: Quando o anti-bot ativa em anexos do V-Mail, o botão foge do mouse, mas responde à navegação por teclado (Tab + Enter).</div>
          </div>
        `;
      },
    },

    // FASE 23: #cam-cela04 (visibilitychange 5s -> PONTO CEGO)
    {
      id: 'cam-cela04',
      label: '# cam-cela04',
      badge: 'REC',
      badgeClass: 'alert',
      title: '# cam-cela04 — Monitoramento da Cela 04',
      render(box) {
        const origTitle = document.title;
        let awayTimer = null;
        let revealed = false;

        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author" style="color:#f87171;">● REC // CAM-04</span><span class="chat-time" id="cam04-status">CAPTURANDO (ABA ATIVA)</span></div>
            <div class="chat-text">Câmera ativa enquanto esta janela estiver em foco. Mensagens clandestinas suprimidas.</div>
          </div>
          <div id="cam04-secret-slot"></div>
        `;

        const statusEl = box.querySelector('#cam04-status');
        const slotEl = box.querySelector('#cam04-secret-slot');

        const revealMsg = () => {
          if (revealed) return;
          revealed = true;
          document.title = 'CAM-04 SUSPENSA // PONTO CEGO';
          if (statusEl) {
            statusEl.textContent = 'SENSOR SUSPENSO';
            statusEl.style.color = '#4ade80';
          }
          if (slotEl) {
            slotEl.innerHTML = `
              <div class="chat-msg" style="border-color:#22c55e; background:rgba(34,197,94,0.08);">
                <div class="chat-msg-head"><span class="chat-author" style="color:#4ade80;">Dra. Amanda Salles</span><span class="chat-time">03:35</span></div>
                <div class="chat-text">Consegui escrever enquanto a câmera pausou!! A chave da brecha de segurança é: <strong>PONTO CEGO</strong></div>
              </div>
            `;
          }
          audio.playSuccessChime();
          terminal.reactOnce(
            'l23-ponto-cego',
            'Funcionou!! Quando você tirou o foco da aba por 5 segundos a câmera pausou e minha mensagem passou no #cam-cela04!'
          );
        };

        const onVisChange = () => {
          if (document.hidden && !revealed) {
            document.title = 'AGUARDE 5s SEM FOCO...';
            clearTimeout(awayTimer);
            awayTimer = setTimeout(() => {
              revealMsg();
            }, 5000);
          } else if (!document.hidden && !revealed) {
            clearTimeout(awayTimer);
            document.title = origTitle;
            if (statusEl) statusEl.textContent = 'VOLTOU ANTES DE 5s';
          }
        };

        engine.addLevelListener(document, 'visibilitychange', onVisChange);
        engine.addLevelCleanup(() => {
          clearTimeout(awayTimer);
          document.title = origTitle;
        });
      },
    },

    // FASE 26 (Pista diegética): #dev-nucleo
    {
      id: 'dev-nucleo',
      label: '# dev-interno (Auth)',
      badge: 'DEV',
      title: '# dev-interno — Autenticação do Reset_Config.sys',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Lucas Dev (Backend)</span><span class="chat-time">17/04</span></div>
            <div class="chat-text">Nota rápida pro pessoal de manutenção: o VanceOS valida o privilégio do Reset_Config.sys lendo a chave <code>cargo_usuario</code> direto no <code>localStorage</code> ("analista" → "diretor").</div>
          </div>
        `;
      },
    },

    // FASE 27: #logs-misturados (Drag-and-drop na ordem 02:10, 02:45, 03:15, 03:33 -> MADRUGADA)
    {
      id: 'logs-misturados',
      label: '# logs-misturados',
      badge: 'SORT',
      title: '# logs-misturados — Ordenação Cronológica',
      render(box) {
        const items = [
          { time: '03:15', text: 'Selamento manual do Setor 04 por Dr. Julian Vance' },
          { time: '02:10', text: 'Corte da linha externa de comunicação' },
          { time: '03:33', text: 'Travamento do relógio e ativação do Protocolo Amanda' },
          { time: '02:45', text: 'Transferência do Sujeito S-07 para a Sala Branca' },
        ];
        const CORRECT_ORDER = ['02:10', '02:45', '03:15', '03:33'];

        box.innerHTML = `
          <div style="font-size:11.5px; color:var(--os-text-muted); margin-bottom:8px;">
            Arraste os blocos (ou use ↑ / ↓) para restaurar a ordem cronológica correta:
          </div>
          <div id="sortable-logs-list" class="sortable-logs-list"></div>
          <div id="sortable-logs-result" style="margin-top:10px;"></div>
        `;

        const listEl = box.querySelector('#sortable-logs-list');
        const resEl = box.querySelector('#sortable-logs-result');
        let dragIdx = null;

        const checkOrder = () => {
          const current = items.map((i) => i.time);
          const ok = current.every((t, idx) => t === CORRECT_ORDER[idx]);
          if (ok) {
            audio.playSuccessChime();
            resEl.innerHTML = `
              <div class="log-viewer-box" style="color:#4ade80; font-weight:700;">
                ✓ CRONOLOGIA RESTAURADA! CHAVE DE AUDITORIA: MADRUGADA
              </div>
            `;
            terminal.reactOnce(
              'l27-sorted',
              'A ordem cronológica fechou perfeitamente! Olha a chave de auditoria que apareceu!'
            );
          } else {
            resEl.innerHTML = '';
          }
        };

        const renderList = () => {
          listEl.innerHTML = '';
          items.forEach((item, idx) => {
            const row = document.createElement('div');
            row.className = 'sortable-log-item';
            row.draggable = true;
            row.innerHTML = `
              <span class="sort-handle">☰</span>
              <strong style="color:#38bdf8;">[${item.time}]</strong>
              <span style="flex:1;">${item.text}</span>
              <button class="app-btn sort-up" type="button" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button class="app-btn sort-down" type="button" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
            `;

            row.addEventListener('dragstart', () => {
              dragIdx = idx;
              row.classList.add('dragging');
            });
            row.addEventListener('dragend', () => row.classList.remove('dragging'));
            row.addEventListener('dragover', (e) => e.preventDefault());
            row.addEventListener('drop', (e) => {
              e.preventDefault();
              if (dragIdx === null || dragIdx === idx) return;
              const [moved] = items.splice(dragIdx, 1);
              items.splice(idx, 0, moved);
              dragIdx = null;
              audio.playKeyClick(140);
              renderList();
              checkOrder();
            });

            row.querySelector('.sort-up')?.addEventListener('click', () => {
              if (idx === 0) return;
              [items[idx - 1], items[idx]] = [items[idx], items[idx - 1]];
              audio.playKeyClick(140);
              renderList();
              checkOrder();
            });
            row.querySelector('.sort-down')?.addEventListener('click', () => {
              if (idx === items.length - 1) return;
              [items[idx + 1], items[idx]] = [items[idx], items[idx + 1]];
              audio.playKeyClick(140);
              renderList();
              checkOrder();
            });

            listEl.appendChild(row);
          });
        };

        renderList();
      },
    },

    // FASE 29 (Pista diegética): #amanda-tiago-cifra
    {
      id: 'amanda-tiago-cifra',
      label: '# Amanda & Tiago (Cifra)',
      badge: '-3',
      title: 'Amanda & Tiago — Histórico de Cifra',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Tiago Mendes</span><span class="chat-time">12/04</span></div>
            <div class="chat-text">Se algum dia eu precisar te mandar uma palavra de emergência sem o filtro pegar, vou usar minha cifra padrão: sempre recuar 3 letras no alfabeto (César -3). Ex: D → A, E → B, F → C.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Dra. Amanda Salles</span><span class="chat-time">12/04</span></div>
            <div class="chat-text">Anotado, Tiago. César -3.</div>
          </div>
        `;
      },
    }
  );

  // --------------------------------------------------------------------------
  // EXPLORADOR: Atalhos dos arquivos e logs do Ato III
  // --------------------------------------------------------------------------
  engine.appExtensions.explorerItems.push(
    { name: 'Rastreio.eml', icon: '📎', meta: 'V-Mail · Fase 22', open: () => wm.launchApp('vmail', { folder: 'cerco-s04', mailId: 'mail-rastreio-22', recreate: true }) },
    { name: 'Spec_Cam.pdf', icon: '📹', meta: 'V-Docs · Fase 23', open: () => wm.launchApp('vdocs', { docId: 'spec-cam-pdf', recreate: true }) },
    { name: 'Planta_S04.svg', icon: '📐', meta: 'V-Docs · Fase 24', open: () => wm.launchApp('vdocs', { docId: 'planta-s04', recreate: true }) },
    { name: 'Osciloscopio.lab', icon: '〰', meta: 'LabSys · Fase 25', open: () => wm.launchApp('labsys-osciloscopio', { recreate: true }) },
    { name: 'Calibracao.doc', icon: '📘', meta: 'V-Docs · 432Hz', open: () => wm.launchApp('vdocs', { docId: 'calibracao-doc', recreate: true }) },
    { name: 'Reset_Config.sys', icon: '🔐', meta: 'V-Docs · Fase 26', open: () => wm.launchApp('vdocs', { docId: 'reset-config-sys', recreate: true }) },
    { name: 'Protocolo_Rede.txt', icon: '🌐', meta: 'V-Docs · Fase 28', open: () => wm.launchApp('vdocs', { docId: 'protocolo-rede-txt', recreate: true }) },
    { name: 'Tiago_Emergencia.eml', icon: '🔑', meta: 'V-Mail · Fase 29', open: () => wm.launchApp('vmail', { folder: 'cerco-s04', mailId: 'mail-tiago-emergencia-29', recreate: true }) },
    { name: 'Disjuntores.lab', icon: '⚡', meta: 'LabSys · Fase 30', open: () => wm.launchApp('labsys-disjuntores', { recreate: true }) },
    { name: 'hardware_api.log', icon: '🗒', meta: 'Log · API', open: () => wm.launchApp('vdocs', { docId: 'hardware-api-log', recreate: true }) }
  );
}
