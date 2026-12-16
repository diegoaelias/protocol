/**
 * VANCE PROTOCOL — Ato V: "Oxigênio e Liberdade" (Fases 41–50)
 * Encerramento da jornada de 50 fases no VanceOS: normalização do suporte de vida,
 * abertura das comportas físicas e chegada à superfície ao amanhecer (#F4F4F0).
 */

import { audio } from '../audio.js';

// ============================================================================
// DEFINIÇÃO DAS 10 FASES FINAIS DO ATO V (Fases 41–50)
// ============================================================================
export const ACT5_LEVELS = [
  {
    id: 41,
    act: 5,
    title: 'Misturador de Ar',
    appHint: 'labsys-misturador',
    introMessage:
      'O reset devolveu o sistema, mas o oxigênio acabou de despencar para 18%! Estou ficando tonta... A pressão das válvulas de ar desregulou completamente. Precisamos equilibrar a mistura atmosférica antes que eu apague!',
    hints: [
      'Há um painel de controle atmosférico nos sistemas do laboratório e documentação técnica nos arquivos.',
      'As três válvulas precisam somar exatamente a pressão nominal descrita no manual de suporte de vida.',
      'Calcule a proporção de cada válvula com base nas porcentagens e diferenças indicadas no manual.',
    ],
    successMessage:
      '21.0% de oxigênio!! Consigo respirar de novo!! O suporte de vida estabilizou! Agora preciso chegar ao controlador das comportas do corredor, mas o ícone gráfico sumiu depois da restauração...',
    onEnter(engine) {
      engine.wm.updateTelemetry({
        o2: 18,
        o2Tag: 'CRÍTICO',
        doors: 'SELADAS',
        psi: 42,
        clock: '03:44',
      });
    },
  },
  {
    id: 42,
    act: 5,
    title: 'Rota das Comportas',
    appHint: 'vdocs',
    introMessage:
      'O painel das comportas do corredor não carregou na interface gráfica depois do reset... Precisamos acessar o controlador físico diretamente pelo endereço interno do sistema.',
    hints: [
      'Procure nos documentos técnicos a tabela de rotas internas do sistema operacional.',
      'Controladores físicos costumam responder quando a âncora correta é informada na barra de endereço.',
      'Navegue diretamente até a âncora do controlador das comportas do Setor 04.',
    ],
    successMessage:
      'CORREDOR conectado! As três comportas blindadas apareceram nos controles! A primeira está bloqueada pedindo o serial de fábrica.',
    onEnter(engine) {
    },
  },
  {
    id: 43,
    act: 5,
    title: 'Comporta 01 — Serial',
    appHint: 'labsys-comporta-01',
    introMessage:
      'A primeira comporta do corredor exige o número serial de fábrica para liberar o selo magnético, mas a plaqueta física aqui dentro foi raspada. O fornecedor deve ter deixado alguma nota sobre onde o serial fica gravado.',
    hints: [
      'Procure correspondências recentes do fornecedor de blindagem no correio eletrônico.',
      'O serial não aparece na área visível da tela, mas nos metadados do cabeçalho do documento.',
      'Inspecione os metadados no cabeçalho da página para ler o código gravado.',
    ],
    successMessage:
      'TR-884 aceito! Comporta 01 aberta! Cheguei na segunda comporta — há um leitor óptico piscando cores sem parar. Não faço ideia de qual cor destrava isso.',
    onEnter(engine) {
      const meta = document.createElement('meta');
      meta.name = 'serial-porta';
      meta.content = 'TR-884';
      document.head.appendChild(meta);
      engine.addLevelTempNode(meta);
    },
  },
  {
    id: 44,
    act: 5,
    title: 'Comporta 02 — Espectral',
    appHint: 'labsys-comporta-02',
    introMessage:
      'A segunda comporta tem um leitor óptico ciclando cores em alta velocidade. Precisamos travar o sensor exatamente no espectro certo — deve haver alguma anotação técnica sobre o mineral usado na calibração.',
    hints: [
      'Consulte os documentos do laboratório sobre a calibração óptica das comportas.',
      'O sensor não mostra códigos nem nomes de cor — observe a tonalidade do mineral mencionado nas notas.',
      'Trave o leitor óptico exatamente quando o visor exibir o tom verde-esmeralda.',
    ],
    successMessage:
      'ESMERALDA confirmada! Comporta 02 destravada! Só falta a terceira comporta do corredor — ela tem um sensor circular acústico que reage a batidas curtas e longas.',
    onEnter(engine) {
    },
  },
  {
    id: 45,
    act: 5,
    title: 'Comporta 03 — Acústica',
    appHint: 'labsys-comporta-03',
    introMessage:
      'A terceira comporta usa um pino acústico mecânico que só destrava com um padrão específico de batidas curtas e longas. Precisamos descobrir qual sequência ele espera.',
    hints: [
      'Procure nos documentos a especificação da trava mecânica da terceira comporta.',
      'O sensor diferencia toques rápidos (curtos) de toques sustentados (longos).',
      'Reproduza no sensor circular o código Morse completo da palavra especificada no manual.',
    ],
    successMessage:
      'ABRIR!! As três comportas internas estão abertas! Espera... acabou de cair uma mensagem urgente na caixa de entrada. É o Julian. Não acredite em nada do que ele disser — ele vai tentar entrar na sua cabeça!',
    onEnter(engine) {
    },
  },
  {
    id: 46,
    act: 5,
    title: 'A Última Mentira',
    appHint: 'vmail',
    introMessage:
      'O Julian está tentando te convencer a fechar tudo e me deixar aqui embaixo! Cuidado com qualquer comando que ele ou os alertas falsos dele pedirem pra você digitar. Mas preste atenção na mensagem dele — transmissões de emergência desse servidor costumam carregar um rodapé quase apagado.',
    hints: [
      'Leia a mensagem final do Dr. Vance com atenção, ignorando as ameaças e alertas plantados.',
      'Examine cuidadosamente o espaço aparentemente vazio abaixo da assinatura dele.',
      'Há um elemento quase transparente no rodapé da mensagem que revela o desvio real.',
    ],
    successMessage:
      'MENTIROSO! Nenhuma palavra dele vai nos parar agora! Cheguei diante da comporta principal da saída com o Lucas — ela pesa toneladas e o pistão hidráulico está sem pressão!',
    onEnter(engine) {
    },
  },
  {
    id: 47,
    act: 5,
    title: 'Pistão Hidráulico',
    appHint: 'labsys-pistao',
    introMessage:
      'Estou de frente para a Comporta Principal com o Lucas! O pistão hidráulico precisa de pressão contínua para erguer essa blindagem — se soltar antes da hora, ela desaba de novo!',
    hints: [
      'Consulte o manual de hidráulica nos documentos e abra o controle do pistão.',
      'O acionamento não funciona com cliques curtos — a pressão precisa ser mantida sem interrupção.',
      'Segure o comando hidráulico continuamente por 10 segundos até completar 100%.',
    ],
    successMessage:
      'COMPORTA levantada!! A escadaria da superfície está logo ali! Espera — uma tela de erro fatal acabou de congelar tudo bem em cima da alavanca de saída!',
    onEnter(engine) {
    },
  },
  {
    id: 48,
    act: 5,
    title: 'Bloqueio Residual',
    appHint: 'labsys-alavanca',
    introMessage:
      'Uma tela de erro fatal cobriu o sistema inteiro bem na hora de puxar a alavanca manual! Mas o servidor já foi restaurado — isso parece lixo de interface preso em cache bloqueando os cliques.',
    hints: [
      'O erro fatal não travou o sistema de verdade — é apenas uma camada visual sobreposta em cache.',
      'Verifique os registros de limpeza pós-reset para confirmar o que está encobrindo a alavanca.',
      'Remova a camada de bloqueio diretamente na estrutura da página para liberar a alavanca abaixo dela.',
    ],
    successMessage:
      'ALAVANCA acionada!! Já estou subindo a escada da superfície com o Lucas! Espera... PARADO! O sonar de movimento da escada acabou de acender!',
    onEnter(engine) {
      const overlay = document.createElement('div');
      overlay.className = 'bloqueio-fatal';
      overlay.innerHTML = `
        <div class="bloqueio-fatal-card">
          <div style="color:#f87171; font-size:16px; font-weight:700; letter-spacing:0.12em; margin-bottom:10px;">
            ⛔ ERRO FATAL // CONTENÇÃO DE EMERGÊNCIA ATIVA
          </div>
          <p style="font-size:12.5px; color:#fecaca; margin:0 0 10px; line-height:1.6;">
            Falha crítica de interface detectada no Setor 04.<br/>
            Sessão visual congelada por protocolo de segurança residual.
          </p>
        </div>
      `;
      document.getElementById('vance-desktop')?.appendChild(overlay);
      engine.addLevelTempNode(overlay);
      audio.playGlitchStatic(200);
    },
  },
  {
    id: 49,
    act: 5,
    title: 'Sonar da Escada',
    appHint: 'labsys-sonar',
    introMessage:
      'Shhh!! O sonar da escada de saída disparou! Qualquer ruído ou movimento faz o alarme reiniciar... Os guardas do turno noturno sempre sabiam como fazer esse sensor recalibrar sozinho!',
    hints: [
      'Procure conversas da equipe de segurança sobre o funcionamento do sonar da escada.',
      'O sensor detecta qualquer atividade de cursor ou teclado enquanto estiver aberto.',
      'Abra o monitoramento do sonar e fique completamente sem mexer no mouse nem no teclado por 12 segundos.',
    ],
    successMessage:
      'SILÊNCIO absoluto... Passamos pelo sonar!! As portas da superfície se abriram de par em par! Estou vendo a luz do sol!!',
    onEnter(engine) {
    },
  },
  {
    id: 50,
    act: 5,
    title: 'Superfície — Amanhecer',
    appHint: 'amanhecer',
    introMessage:
      'Nós conseguimos... Estamos do lado de fora. O Lucas está seguro, o dossiê chegou à superfície e o céu está amanhecendo. Obrigada por ficar comigo da primeira até a última linha de código. Como você quer assinar o encerramento do Vance Protocol?',
    hints: [
      'Todas as 49 travas anteriores foram vencidas. Só existe uma palavra para assinar o fim desta história.',
      'Digite LIVRE no terminal para encerrar o Vance Protocol e ver os créditos finais.',
    ],
    successMessage:
      'LIVRE. Obrigada por tudo, Operador. Nunca vou esquecer que você não fechou aquela aba.',
    onEnter(engine) {
      // Fecha janelas extras e dissolve suavemente para o tema claro #F4F4F0
      engine.wm.getAllWindows().forEach((w) => engine.wm.closeWindow(w.id));
      document.body.classList.add('daylight-finale');
      engine.terminal.el?.classList.add('finale-centered');
      audio.playCalmEnding();
      engine.wm.updateTelemetry({
        o2: '21.0',
        o2Tag: 'NORMAL',
        doors: 'ABERTAS',
        psi: 75,
        clock: '06:02',
      });
      engine.terminal.updateProtocolStatus({
        backupPct: 100,
        factoryReset: 'EXECUTADO',
        oxygenDoors: 'NORMALIZADO',
      });
      engine.terminal.addMessage(
        '=== STATUS FINAL — VANCE PROTOCOL ===\n• BACKUP: 100% ENVIADO\n• VANCEOS: RESTAURADO\n• OXIGÊNIO: 21.0% NORMAL\n• PORTAS: ABERTAS\n\nDigite LIVRE para assinar o encerramento.',
        'system'
      );
    },
  },
];

// ============================================================================
// REGISTRO DOS APPS, E-MAILS, CHATS, DOCUMENTOS E LOGS DO ATO V
// ============================================================================
export function registerAct5Extensions(engine) {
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
  // LABSYS 1: Misturador_Ar (Fase 41 -> A=30, B=25, C=20 = 75 PSI -> OXIGENIO)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-misturador', () => {
    const win = wm.createWindow({
      id: 'labsys-misturador',
      title: 'LabSys — Misturador_Ar (Suporte de Vida)',
      icon: '💨',
      width: 550,
      height: 390,
      content: `
        <div class="app-main" style="padding:14px; gap:12px;">
          <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:11.5px;">
            <span>PRESSÃO TOTAL: <strong id="mix-psi" style="color:#f87171;">42 PSI</strong></span>
            <span id="mix-o2" style="color:#f87171; font-weight:700;">O₂: 18.0% [CRÍTICO]</span>
          </div>

          <div class="slider-panel" style="width:100%;">
            <div class="slider-group">
              <div class="slider-head"><span>VÁLVULA A (N₂ / BASE)</span><span id="val-a-txt">14 PSI</span></div>
              <input id="val-a" type="range" min="0" max="50" value="14" />
            </div>
            <div class="slider-group">
              <div class="slider-head"><span>VÁLVULA B (O₂ PURO)</span><span id="val-b-txt">14 PSI</span></div>
              <input id="val-b" type="range" min="0" max="50" value="14" />
            </div>
            <div class="slider-group">
              <div class="slider-head"><span>VÁLVULA C (ESTABILIZADOR)</span><span id="val-c-txt">14 PSI</span></div>
              <input id="val-c" type="range" min="0" max="50" value="14" />
            </div>
          </div>

          <div id="mix-result" class="log-viewer-box" style="min-height:54px;">
            Atmosfera crítica — ajuste a proporção das três válvulas de pressão.
          </div>
        </div>
      `,
    });

    const sA = win.contentEl.querySelector('#val-a');
    const sB = win.contentEl.querySelector('#val-b');
    const sC = win.contentEl.querySelector('#val-c');
    const tA = win.contentEl.querySelector('#val-a-txt');
    const tB = win.contentEl.querySelector('#val-b-txt');
    const tC = win.contentEl.querySelector('#val-c-txt');
    const psiEl = win.contentEl.querySelector('#mix-psi');
    const o2El = win.contentEl.querySelector('#mix-o2');
    const resEl = win.contentEl.querySelector('#mix-result');

    const updateMix = () => {
      const a = Number(sA.value);
      const b = Number(sB.value);
      const c = Number(sC.value);
      const total = a + b + c;

      tA.textContent = `${a} PSI`;
      tB.textContent = `${b} PSI`;
      tC.textContent = `${c} PSI`;
      psiEl.textContent = `${total} PSI`;

      if (a === 30 && b === 25 && c === 20) {
        audio.playSuccessChime();
        psiEl.style.color = '#4ade80';
        o2El.style.color = '#4ade80';
        o2El.textContent = 'O₂: 21.0% [NORMAL]';
        wm.updateTelemetry({ o2: '21.0', o2Tag: 'NORMAL', doors: 'SELADAS', psi: 75, clock: '03:45' });
        resEl.style.color = '#4ade80';
        resEl.innerHTML = `
          <strong>✓ ATMOSFERA NORMALIZADA — O₂: 21.0% [NORMAL] (75 PSI)!</strong><br/>
          CHAVE DO SUPORTE DE VIDA: <strong>OXIGENIO</strong>
        `;
        terminal.reactOnce('l41-o2-ok', 'O ar voltou ao normal!! 21.0% de oxigênio! Mande a chave no terminal!');
      } else {
        psiEl.style.color = total === 75 ? '#fbbf24' : '#f87171';
        o2El.style.color = '#f87171';
        o2El.textContent = 'O₂: 18.0% [CRÍTICO]';
        resEl.style.color = '';
        resEl.textContent =
          total === 75
            ? 'Pressão nominal atingida, mas proporção entre as válvulas está desequilibrada.'
            : 'Atmosfera crítica — ajuste a proporção das três válvulas de pressão.';
      }
    };

    [sA, sB, sC].forEach((sl) => sl?.addEventListener('input', updateMix));
    return win;
  });

  // --------------------------------------------------------------------------
  // LABSYS 2: Comporta_01 (Fase 43 -> <meta name="serial-porta" content="TR-884">)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-comporta-01', () => {
    return wm.createWindow({
      id: 'labsys-comporta-01',
      title: 'LabSys — Comporta_01 (Serial de Fábrica)',
      icon: '🚪',
      width: 520,
      height: 280,
      content: `
        <div class="app-main" style="padding:18px; gap:12px;">
          <div style="font-family:var(--font-mono); font-size:13px; color:#fbbf24; font-weight:700;">
            COMPORTA BLINDADA 01 // AUTENTICAÇÃO DE FÁBRICA
          </div>
          <p style="font-size:12px; color:var(--os-text-muted); margin:0; line-height:1.6;">
            Informe o serial de fábrica da comporta para liberar o selo magnético.
          </p>
          <div class="log-viewer-box">
            STATUS: AGUARDANDO SERIAL DE FÁBRICA NO TERMINAL AMANDA...
          </div>
        </div>
      `,
    });
  });

  // --------------------------------------------------------------------------
  // LABSYS 3: Comporta_02 (Fase 44 -> #10B981 -> ESMERALDA)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-comporta-02', () => {
    const COLORS = [
      { hex: '#EF4444', name: 'VERMELHO' },
      { hex: '#F59E0B', name: 'ÂMBAR' },
      { hex: '#3B82F6', name: 'AZUL COBALTO' },
      { hex: '#10B981', name: 'VERDE-ESMERALDA', ok: true },
      { hex: '#8B5CF6', name: 'VIOLETA' },
      { hex: '#06B6D4', name: 'CIANO' },
    ];
    let idx = 0;
    let locked = false;

    const win = wm.createWindow({
      id: 'labsys-comporta-02',
      title: 'LabSys — Comporta_02 (Leitor Óptico)',
      icon: '🟢',
      width: 520,
      height: 340,
      content: `
        <div class="app-main" style="padding:16px; gap:12px; align-items:center;">
          <div id="c02-swatch" class="optical-swatch"></div>
          <button id="c02-lock-btn" class="app-btn phosphor" type="button">🎯 Travar Leitor Óptico</button>
          <div id="c02-result" class="log-viewer-box" style="width:100%; text-align:center;">
            Aguardando travamento no espectro calibrado...
          </div>
        </div>
      `,
    });

    const swatch = win.contentEl.querySelector('#c02-swatch');
    const btn = win.contentEl.querySelector('#c02-lock-btn');
    const res = win.contentEl.querySelector('#c02-result');

    const draw = () => {
      const c = COLORS[idx];
      swatch.style.backgroundColor = c.hex;
      swatch.innerHTML = `<strong style="font-size:13px; letter-spacing:0.18em; opacity:0.85;">LEITOR ÓPTICO ATIVO</strong>`;
    };
    draw();

    const timer = engine.addLevelInterval(() => {
      if (locked || !document.body.contains(swatch)) return;
      idx = (idx + 1) % COLORS.length;
      draw();
    }, 360);

    btn?.addEventListener('click', () => {
      if (locked) return;
      const c = COLORS[idx];
      if (c.ok) {
        locked = true;
        clearInterval(timer);
        audio.playSuccessChime();
        btn.disabled = true;
        btn.textContent = '✓ ESPECTRO CALIBRADO TRAVADO';
        res.style.color = '#4ade80';
        res.innerHTML = '<strong>✓ LEITOR ÓPTICO ABERTO!</strong> CHAVE: <strong>ESMERALDA</strong>';
        terminal.reactOnce('l44-esmeralda', 'Travou no espectro exato!! Mande a chave no terminal!');
      } else {
        audio.playErrorBuzz();
        res.style.color = '#f87171';
        res.textContent = '✗ Espectro rejeitado pelo leitor óptico. Tente novamente.';
      }
    });

    return win;
  });

  // --------------------------------------------------------------------------
  // LABSYS 4: Comporta_03 (Fase 45 -> Pino Acústico Morse ABRIR)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-comporta-03', () => {
    const TARGET = [
      { letter: 'A', code: '.-' },
      { letter: 'B', code: '-...' },
      { letter: 'R', code: '.-.' },
      { letter: 'I', code: '..' },
      { letter: 'R', code: '.-.' },
    ];
    let lIdx = 0;
    let sIdx = 0;
    let pressStart = 0;
    let solved = false;

    const win = wm.createWindow({
      id: 'labsys-comporta-03',
      title: 'LabSys — Comporta_03 (Pino Acústico Morse)',
      icon: '🔊',
      width: 540,
      height: 370,
      content: `
        <div class="app-main" style="padding:16px; gap:12px; align-items:center;">
          <div class="morse-chip-row" id="c03-chips">
            ${TARGET.map(
              (item, i) => `
              <div class="morse-chip" data-l="${i}">
                <div style="font-weight:700;">${item.letter}</div>
                <div>${[...item.code].map((ch, j) => `<span class="mc-sym" data-s="${j}">${ch}</span>`).join('')}</div>
              </div>`
            ).join('')}
          </div>

          <button id="c03-sensor" class="acoustic-circle-btn" type="button">
            PULSO<br/><small>CURTO (.) / LONGO (-)</small>
          </button>

          <div id="c03-status" class="log-viewer-box" style="width:100%; text-align:center;">
            Clique rápido (&lt;230ms) = ponto (.) · Segure (&ge;230ms) = traço (-)
          </div>
        </div>
      `,
    });

    const sensor = win.contentEl.querySelector('#c03-sensor');
    const status = win.contentEl.querySelector('#c03-status');

    const syncUI = () => {
      win.contentEl.querySelectorAll('.morse-chip').forEach((chip, i) => {
        chip.classList.toggle('done', i < lIdx);
        chip.classList.toggle('active', i === lIdx && !solved);
        chip.querySelectorAll('.mc-sym').forEach((sym, j) => {
          sym.classList.toggle('lit', i < lIdx || (i === lIdx && j < sIdx));
        });
      });
    };
    syncUI();

    const onDown = (e) => {
      if (solved) return;
      e.preventDefault();
      pressStart = performance.now();
      sensor.classList.add('pressed');
    };

    const onUp = (e) => {
      if (solved || !pressStart) return;
      e.preventDefault();
      const dt = performance.now() - pressStart;
      pressStart = 0;
      sensor.classList.remove('pressed');

      const sym = dt >= 230 ? '-' : '.';
      audio.playSineWave(720, sym === '-' ? 240 : 95, 0.12);

      const expected = TARGET[lIdx].code[sIdx];
      if (sym === expected) {
        sIdx++;
        if (sIdx >= TARGET[lIdx].code.length) {
          lIdx++;
          sIdx = 0;
        }
        syncUI();
        if (lIdx >= TARGET.length) {
          solved = true;
          audio.playSuccessChime();
          sensor.classList.add('done');
          status.style.color = '#4ade80';
          status.innerHTML = '<strong>✓ PINO ACÚSTICO LIBERADO!</strong> CHAVE: <strong>ABRIR</strong>';
          terminal.reactOnce('l45-abrir', 'O pino acústico destravou!! Mande ABRIR no terminal!');
        } else {
          status.style.color = '#4ade80';
          status.textContent = `Pulso "${sym}" aceito (${Math.round(dt)}ms).`;
        }
      } else {
        audio.playErrorBuzz();
        sIdx = 0;
        syncUI();
        status.style.color = '#f87171';
        status.textContent = `Ritmo incorreto ("${sym}", esperado "${expected}"). Reiniciando letra ${TARGET[lIdx].letter}.`;
      }
    };

    sensor.addEventListener('pointerdown', onDown);
    engine.addLevelListener(window, 'pointerup', onUp);

    return win;
  });

  // --------------------------------------------------------------------------
  // LABSYS 5: Pistao_Hidraulico (Fase 47 -> Segurar 10s -> COMPORTA)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-pistao', () => {
    const HOLD_MS = 10000;
    const desktop = document.getElementById('vance-desktop');
    let holding = false;
    let done = false;
    let startTs = 0;
    let rafId = null;
    let hOsc = null;
    let hGain = null;

    const win = wm.createWindow({
      id: 'labsys-pistao',
      title: 'LabSys — Pistao_Hidraulico (Comporta Principal)',
      icon: '⚙',
      width: 540,
      height: 340,
      content: `
        <div class="app-main" style="padding:18px; gap:14px; align-items:center;">
          <div id="pist-label" style="font-family:var(--font-mono); font-size:13px; color:#fbbf24; font-weight:700;">
            PRESSÃO HIDRÁULICA: 0% (0.0s / 10.0s)
          </div>
          <div class="pist-bar-track"><div id="pist-bar-fill" class="pist-bar-fill"></div></div>
          <button id="pist-hold-btn" class="pist-hold-btn" type="button">
            [ SEGURE: FORÇAR COMPORTA PRINCIPAL ]
          </button>
          <div id="pist-result" class="log-viewer-box" style="width:100%; text-align:center;">
            Pressão hidráulica em repouso. Aguardando acionamento contínuo.
          </div>
        </div>
      `,
    });

    const lbl = win.contentEl.querySelector('#pist-label');
    const fill = win.contentEl.querySelector('#pist-bar-fill');
    const btn = win.contentEl.querySelector('#pist-hold-btn');
    const res = win.contentEl.querySelector('#pist-result');

    const stopHydraulics = (reset = true) => {
      holding = false;
      btn.classList.remove('holding');
      cancelAnimationFrame(rafId);
      if (hOsc) {
        try {
          hOsc.stop();
          hOsc.disconnect();
          hGain?.disconnect();
        } catch {}
        hOsc = null;
        hGain = null;
      }
      if (desktop) desktop.style.transform = '';
      if (reset && !done) {
        fill.style.width = '0%';
        lbl.textContent = 'DESPRESSURIZADO! 0% — SEGURE SEM SOLTAR POR 10s';
        audio.playErrorBuzz();
      }
    };

    const tick = () => {
      if (!holding || done) return;
      const elapsed = performance.now() - startTs;
      const p = Math.min(1, elapsed / HOLD_MS);
      const pct = Math.round(p * 100);
      fill.style.width = `${pct}%`;
      lbl.textContent = `PRESSÃO HIDRÁULICA: ${pct}% (${(elapsed / 1000).toFixed(1)}s / 10.0s)`;

      if (hOsc && audio.ctx) {
        hOsc.frequency.setTargetAtTime(50 + p * 210, audio.ctx.currentTime, 0.04);
        hGain.gain.setTargetAtTime(0.04 + p * 0.14, audio.ctx.currentTime, 0.04);
      }

      if (desktop) {
        const amp = p * 7;
        desktop.style.transform = `translate(${((Math.random() - 0.5) * amp * 2).toFixed(1)}px, ${((Math.random() - 0.5) * amp * 2).toFixed(1)}px)`;
      }

      if (p >= 1) {
        done = true;
        stopHydraulics(false);
        audio.playHydraulicPiston();
        btn.disabled = true;
        btn.textContent = '✓ COMPORTA PRINCIPAL ERGUIDA!';
        lbl.style.color = '#4ade80';
        lbl.textContent = 'PRESSÃO MÁXIMA ATINGIDA — 100%';
        res.style.color = '#4ade80';
        res.innerHTML = '<strong>✓ PISTÃO TOTALMENTE RECOLHIDO!</strong> CHAVE: <strong>COMPORTA</strong>';
        terminal.reactOnce('l47-comporta', 'A comporta principal levantou!! Mande COMPORTA no terminal!');
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const onStart = (e) => {
      if (done || holding) return;
      e.preventDefault();
      holding = true;
      startTs = performance.now();
      btn.classList.add('holding');
      const actx = audio.init();
      if (actx) {
        hOsc = actx.createOscillator();
        hGain = actx.createGain();
        hOsc.type = 'sawtooth';
        hOsc.frequency.value = 50;
        hGain.gain.value = 0.04;
        hOsc.connect(hGain);
        hGain.connect(audio.masterGain);
        hOsc.start();
      }
      rafId = requestAnimationFrame(tick);
    };

    const onCancel = () => {
      if (holding && !done) stopHydraulics(true);
    };

    btn.addEventListener('mousedown', onStart);
    btn.addEventListener('touchstart', onStart, { passive: false });
    btn.addEventListener('mouseleave', onCancel);
    engine.addLevelListener(window, 'mouseup', onCancel);
    engine.addLevelListener(window, 'touchend', onCancel);
    engine.addLevelCleanup(() => stopHydraulics(false));

    return win;
  });

  // --------------------------------------------------------------------------
  // LABSYS 6: Alavanca_Saida (Fase 48 -> abaixo de div.bloqueio-fatal -> ALAVANCA)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-alavanca', () => {
    const win = wm.createWindow({
      id: 'labsys-alavanca',
      title: 'LabSys — Alavanca Manual de Saída',
      icon: '🟢',
      width: 480,
      height: 270,
      content: `
        <div class="app-main" style="padding:20px; gap:14px; align-items:center; justify-content:center;">
          <button id="btn-puxar-alavanca" class="alavanca-green-btn" type="button">
            ⬇ PUXAR ALAVANCA MANUAL DE SAÍDA
          </button>
          <div id="alavanca-res" class="log-viewer-box" style="width:100%; text-align:center;">
            Alavanca física pronta abaixo da camada de erro.
          </div>
        </div>
      `,
    });

    const btn = win.contentEl.querySelector('#btn-puxar-alavanca');
    const res = win.contentEl.querySelector('#alavanca-res');

    btn?.addEventListener('click', () => {
      audio.playHydraulicPiston();
      btn.disabled = true;
      btn.textContent = '✓ ALAVANCA ACIONADA!';
      res.style.color = '#4ade80';
      res.innerHTML = '<strong>✓ ESCADARIA LIBERADA!</strong> CHAVE: <strong>ALAVANCA</strong>';
      terminal.reactOnce('l48-alavanca', 'Puxamos a alavanca!! Mande ALAVANCA no terminal!');
    });

    return win;
  });

  // --------------------------------------------------------------------------
  // LABSYS 7: Sonar_Escada (Fase 49 -> 12s sem mouse ou tecla -> SILENCIO)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-sonar', () => {
    const REQUIRED_SEC = 12;
    let stillSec = 0;
    let solved = false;

    const win = wm.createWindow({
      id: 'labsys-sonar',
      title: 'LabSys — Sonar_Escada (Sensor de Movimento)',
      icon: '📡',
      width: 520,
      height: 310,
      content: `
        <div class="app-main" style="padding:18px; gap:14px; align-items:center;">
          <div style="font-family:var(--font-mono); font-size:13px; color:#fbbf24; font-weight:700;" id="sonar-timer-txt">
            SILÊNCIO CONTÍNUO: 0.0s / 12.0s
          </div>
          <div class="pist-bar-track"><div id="sonar-bar-fill" class="pist-bar-fill"></div></div>
          <div id="sonar-status" class="log-viewer-box" style="width:100%; text-align:center;">
            Sensor ativo: qualquer movimento de mouse ou tecla reinicia a contagem.
          </div>
        </div>
      `,
    });

    const txt = win.contentEl.querySelector('#sonar-timer-txt');
    const fill = win.contentEl.querySelector('#sonar-bar-fill');
    const status = win.contentEl.querySelector('#sonar-status');

    const resetStill = () => {
      if (solved) return;
      if (stillSec > 0.4) {
        status.style.color = '#f87171';
        status.textContent = 'MOVIMENTO DETECTADO! Contagem reiniciada — fique completamente imóvel por 12s.';
      }
      stillSec = 0;
      fill.style.width = '0%';
      txt.textContent = `SILÊNCIO CONTÍNUO: 0.0s / ${REQUIRED_SEC}.0s`;
    };

    engine.addLevelListener(window, 'mousemove', resetStill);
    engine.addLevelListener(window, 'keydown', resetStill);
    engine.addLevelListener(window, 'pointerdown', resetStill);

    engine.addLevelInterval(() => {
      if (solved || !document.body.contains(txt)) return;
      stillSec += 0.2;
      const pct = Math.min(100, (stillSec / REQUIRED_SEC) * 100);
      fill.style.width = `${pct}%`;
      txt.textContent = `SILÊNCIO CONTÍNUO: ${Math.min(REQUIRED_SEC, stillSec).toFixed(1)}s / ${REQUIRED_SEC}.0s`;

      if (stillSec >= REQUIRED_SEC) {
        solved = true;
        audio.playSuccessChime();
        txt.style.color = '#4ade80';
        txt.textContent = 'SONAR RECALIBRADO — 12.0s DE SILÊNCIO!';
        status.style.color = '#4ade80';
        status.innerHTML = '<strong>✓ PORTAS DA SUPERFÍCIE ABERTAS!</strong> CHAVE: <strong>SILENCIO</strong>';
        wm.updateTelemetry({ o2: '21.0', o2Tag: 'NORMAL', doors: 'ABERTAS', psi: 75, clock: '05:58' });
        terminal.reactOnce('l49-silencio', 'O sonar recalibrou!! As portas da superfície estão ABERTAS! Mande SILENCIO no terminal!');
      }
    }, 200);

    return win;
  });

  // --------------------------------------------------------------------------
  // V-DOCS: Manuais e Logs do Ato V
  // --------------------------------------------------------------------------
  engine.appExtensions.docItems.push(
    {
      id: 'suporte-vida',
      label: 'Suporte_Vida.pdf',
      pathName: 'Suporte_Vida.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Suporte_Vida.pdf — Misturador Atmosférico</div></div>
            <span class="vdoc-doc-stamp">O₂</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[ESPECIFICAÇÃO DE SUPORTE DE VIDA — SETOR 04 / REV. 4.2]

1. PRESSÃO NOMINAL DE OPERAÇÃO
   Para restabelecer atmosfera respirável (21.0% O₂), o somatório das três
   válvulas do misturador deve atingir exatamente 75 PSI.

2. REGRAS DE EQUILÍBRIO GASOSO
   • Válvula A (Base N₂): deve corresponder exatamente a 40% da pressão total.
   • Válvula C (Estabilizador): opera sempre 10 PSI abaixo da Válvula A para
     evitar condensação nas linhas criogênicas.
   • Válvula B (O₂ Puro): absorve exatamente a pressão residual restante até
     completar a carga nominal do sistema.

3. ADVERTÊNCIA
   Misturas que atinjam 75 PSI fora da proporção acima mantêm o bloqueio de
   segurança ativo.</div>
        `;
      },
    },
    {
      id: 'rotas-os',
      label: 'Rotas_OS.txt',
      pathName: 'Rotas_OS.txt',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Rotas_OS.txt — Endereços Diretos do Kernel</div></div>
            <span class="vdoc-doc-stamp">ROTAS</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[TABELA DE ROTAS INTERNAS — VANCE_OS KERNEL]
• Painel de Telemetria .... #labsys-core
• Controlador das Comportas: <span class="log-warn">#portas-setor-04</span>
• Diagnóstico Passivo ..... #sys-idle</div>
          <div id="rota-corredor-slot" style="margin-top:12px;"></div>
        `;

        const slot = paper.querySelector('#rota-corredor-slot');
        const checkHash = () => {
          if (window.location.hash.toLowerCase().includes('portas-setor-04')) {
            audio.playSuccessChime();
            if (slot) {
              slot.innerHTML = `
                <div class="log-viewer-box" style="color:#4ade80; font-weight:700;">
                  ✓ ROTA #portas-setor-04 CONECTADA! CHAVE DO CONTROLADOR: CORREDOR
                </div>
              `;
            }
            terminal.reactOnce('l42-corredor', 'A rota #portas-setor-04 conectou ao controlador físico!! Mande a chave no terminal!');
          }
        };

        engine.addLevelListener(window, 'hashchange', checkHash);
        checkHash();
        engine.addLevelCleanup(() => {
          if (window.location.hash.toLowerCase().includes('portas-setor-04')) {
            try {
              history.replaceState(null, '', window.location.pathname + window.location.search);
            } catch {}
          }
        });
      },
    },
    {
      id: 'sensor-optico',
      label: 'Sensor_Optico.pdf',
      pathName: 'Sensor_Optico.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Sensor_Optico.pdf — Comporta 02</div></div>
            <span class="vdoc-doc-stamp">ÓPTICO</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[DIÁRIO DE CALIBRAÇÃO ÓPTICA — COMPORTA_02]

Nota do Eng. F. Duarte:
"Desativamos a leitura numérica no visor da segunda comporta para evitar
clonagem por câmera externa. O filtro óptico permanece calibrado exclusivamente
na banda de absorção do berilo verde natural — a tonalidade clássica de
esmeralda. Qualquer outro matiz reinicia a trava."</div>
        `;
      },
    },
    {
      id: 'trava-mecanica',
      label: 'Trava_Mecanica.txt',
      pathName: 'Trava_Mecanica.txt',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Trava_Mecanica.txt — Pino Acústico (Comporta 03)</div></div>
            <span class="vdoc-doc-stamp">MORSE</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[SEQUÊNCIA ACÚSTICA — COMPORTA_03]
Palavra-chave em Código Morse: ABRIR

  A: .-
  B: -...
  R: .-.
  I: ..
  R: .-.</div>
        `;
      },
    },
    {
      id: 'hidraulica-pdf',
      label: 'Hidraulica.pdf',
      pathName: 'Hidraulica.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Hidraulica.pdf — Comporta Principal</div></div>
            <span class="vdoc-doc-stamp">10s HOLD</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[OPERAÇÃO MANUAL — PISTAO_HIDRAULICO]

Mantenha o comando "Forçar Comporta Principal" pressionado por 10 segundos contínuos sem soltar até a pressão alcançar 100%.</div>
        `;
      },
    },
    {
      id: 'sys-cleanup-log',
      label: 'sys_cleanup.log',
      pathName: 'sys_cleanup.log',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">sys_cleanup.log — Limpeza Pós-Reset</div></div>
            <span class="vdoc-doc-stamp">CLEANUP</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[03:54:01] [CLEANUP] Verificando camadas residuais na interface pós-reset...
<span class="log-warn">[03:54:02] [WARN] Camada de contenção fatal presa em cache visual sobrepondo o acionador manual subjacente. Limpeza manual da árvore de interface necessária.</span></div>
        `;
      },
    }
  );

  // --------------------------------------------------------------------------
  // V-MAIL: Pasta "Liberdade S-04" (Fases 43 e 46)
  // --------------------------------------------------------------------------
  engine.appExtensions.mailFolders.push({
    id: 'liberdade-s04',
    label: 'Liberdade S-04',
    badgeClass: 'alert',
    mails: [
      {
        id: 'mail-nota-blindagem-43',
        sender: 'Fornecedor Blindagem <eng@titan-doors.ind>',
        subject: 'Nota_Blindagem.eml // Serial de Fábrica Comporta 01',
        date: '19/04 03:46',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Nota_Blindagem.eml // Serial de Fábrica Comporta 01</div>
            </div>
            <div class="vmail-body">Por segurança, o serial de fábrica da Comporta 01 não é exibido na interface do painel. Ele permanece gravado apenas nos metadados ocultos do cabeçalho do documento do terminal controlador.</div>
          `;
        },
      },
      {
        id: 'mail-vance-final-46',
        sender: 'Dr. Julian Vance <j.vance@vancebiotech.corp>',
        subject: 'Vance_Final.eml // PARE AGORA — ELA ESTÁ MENTINDO',
        date: '19/04 03:51',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Vance_Final.eml // PARE AGORA — ELA ESTÁ MENTINDO</div>
              <div class="vmail-headers"><span>De: Dr. Julian Vance &lt;j.vance@vancebiotech.corp&gt;</span></div>
            </div>
            <div class="vmail-body">Operador,

Você foi manipulado desde o primeiro minuto. Amanda Salles não é uma pesquisadora presa — ela sabotou o experimento e está colocando todo o setor em risco. Feche esta aba agora antes que você abra a comporta principal.

Não acredite nela. Desconecte imediatamente.</div>

            <div style="margin-top:26px; padding-top:10px; border-top:1px dashed #1e293b;">
              <button id="vance-ghost-link" type="button" class="vance-ghost-link">
                [DESVIO DE EMERGÊNCIA // CHAVE: MENTIROSO]
              </button>
            </div>
            <div id="vance-ghost-reveal" style="margin-top:8px;"></div>
          `;

          const link = readerEl.querySelector('#vance-ghost-link');
          const reveal = readerEl.querySelector('#vance-ghost-reveal');
          link?.addEventListener('click', () => {
            audio.playSuccessChime();
            link.style.opacity = '1';
            reveal.innerHTML =
              '<div class="log-viewer-box" style="color:#4ade80; font-weight:700;">CHAVE DE DESVIO REVELADA: MENTIROSO</div>';
            terminal.reactOnce('l46-mentiroso', 'Você achou o link oculto no rodapé do e-mail dele! Mande MENTIROSO no terminal!');
          });
        },
      },
      {
        id: 'mail-vance-selar-rh',
        sender: 'Segurança Biológica <bio-alert@vancebiotech.corp>',
        subject: 'ALERTA VERMELHO // Contaminação Atmosférica na Superfície',
        date: '19/04 03:53',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">ALERTA VERMELHO // Contaminação Atmosférica na Superfície</div>
              <div class="vmail-headers"><span>De: Segurança Biológica &lt;bio-alert@vancebiotech.corp&gt;</span></div>
            </div>
            <div class="vmail-body">AVISO PRIORITÁRIO AO OPERADOR EXTERNO:

Sensores externos detectaram vazamento tóxico na escadaria da superfície. Abrir as comportas finais exporá os ocupantes do Setor 04 a risco letal imediato.

Para manter a Dra. Amanda Salles protegida no subsolo até a chegada da equipe de contenção, insira imediatamente o código de proteção no terminal:

  SELAR

— Comando de Contenção Biológica Vance</div>
          `;
        },
      },
    ],
  });

  // --------------------------------------------------------------------------
  // V-CHAT: Canal #seguranca-turnoB-sonar (Fase 49)
  // --------------------------------------------------------------------------
  engine.appExtensions.chatChannels.push({
    id: 'seguranca-turnoB-sonar',
    label: '# seguranca-turnoB (Sonar)',
    badge: '12s',
    title: '# seguranca-turnoB — Sonar da Escada',
    render(box) {
      box.innerHTML = `
        <div class="chat-msg">
          <div class="chat-msg-head"><span class="chat-author">Guarda Rocha (Turno B)</span><span class="chat-time">18/04</span></div>
          <div class="chat-text">Cuidado quando o Sonar_Escada ativar na saída de emergência: ele detecta qualquer mexida de mouse ou tecla.</div>
        </div>
        <div class="chat-msg">
          <div class="chat-msg-head"><span class="chat-author">Guarda Teles (Turno B)</span><span class="chat-time">18/04</span></div>
          <div class="chat-text">Pra desligar é só ficar parado: o sonar recalibra o silêncio automaticamente após 12 segundos sem qualquer movimento de cursor ou tecla.</div>
        </div>
      `;
    },
  });

  // --------------------------------------------------------------------------
  // EXPLORADOR: Atalhos do Ato V
  // --------------------------------------------------------------------------
  engine.appExtensions.explorerItems.push(
    { name: 'Misturador_Ar.lab', icon: '💨', meta: 'LabSys · Suporte de Vida', open: () => wm.launchApp('labsys-misturador', { recreate: true }) },
    { name: 'Suporte_Vida.pdf', icon: '📘', meta: 'V-Docs · Manual', open: () => wm.launchApp('vdocs', { docId: 'suporte-vida', recreate: true }) },
    { name: 'Rotas_OS.txt', icon: '🗺', meta: 'V-Docs · Kernel', open: () => wm.launchApp('vdocs', { docId: 'rotas-os', recreate: true }) },
    { name: 'Comporta_01.lab', icon: '🚪', meta: 'LabSys · Acesso 01', open: () => wm.launchApp('labsys-comporta-01', { recreate: true }) },
    { name: 'Comporta_02.lab', icon: '🟢', meta: 'LabSys · Acesso 02', open: () => wm.launchApp('labsys-comporta-02', { recreate: true }) },
    { name: 'Sensor_Optico.pdf', icon: '📘', meta: 'V-Docs · Calibração', open: () => wm.launchApp('vdocs', { docId: 'sensor-optico', recreate: true }) },
    { name: 'Comporta_03.lab', icon: '🔊', meta: 'LabSys · Acesso 03', open: () => wm.launchApp('labsys-comporta-03', { recreate: true }) },
    { name: 'Trava_Mecanica.txt', icon: '📘', meta: 'V-Docs · Especificação', open: () => wm.launchApp('vdocs', { docId: 'trava-mecanica', recreate: true }) },
    { name: 'Pistao_Hidraulico.lab', icon: '⚙', meta: 'LabSys · Comporta Principal', open: () => wm.launchApp('labsys-pistao', { recreate: true }) },
    { name: 'Hidraulica.pdf', icon: '📘', meta: 'V-Docs · Operação', open: () => wm.launchApp('vdocs', { docId: 'hidraulica-pdf', recreate: true }) },
    { name: 'sys_cleanup.log', icon: '🗒', meta: 'Log · Sistema', open: () => wm.launchApp('vdocs', { docId: 'sys-cleanup-log', recreate: true }) },
    { name: 'Sonar_Escada.lab', icon: '📡', meta: 'LabSys · Saída', open: () => wm.launchApp('labsys-sonar', { recreate: true }) }
  );
}
