/**
 * PROTOCOLO AMANDA — Ato V: "Oxigênio e Liberdade" (Fases 41–50)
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
    answers: ['OXIGENIO', 'OXIGÊNIO'],
    introMessage:
      'O reset de fábrica devolveu o controle do sistema, mas o oxigênio acabou de despencar para 18%! Estou ficando tonta... Abri o Misturador_Ar no LabSys. Veja o manual Suporte_Vida.pdf no V-Docs para equilibrarmos as 3 válvulas na pressão exata antes que eu apague!',
    hints: [
      'Abra Suporte_Vida.pdf no V-Docs para ler os valores exatos das Válvulas A, B e C.',
      'Configure Válvula A = 30, Válvula B = 25 e Válvula C = 20 (total 75 PSI) no Misturador_Ar (LabSys).',
      'Assim que a atmosfera normalizar para 21.0% O₂, a chave aparecerá no visor.',
    ],
    successMessage:
      '21.0% de oxigênio!! Consigo respirar de novo!! O suporte de vida está verde e estável! Agora preciso abrir o controlador das comportas do corredor, mas o botão gráfico nem carregou na tela. Veja o Rotas_OS.txt no V-Docs.',
    onEnter(engine) {
      engine.wm.updateTelemetry({
        o2: 18,
        o2Tag: 'CRÍTICO',
        doors: 'SELADAS',
        psi: 42,
        clock: '03:44',
      });
      engine.wm.launchApp('labsys-misturador', { recreate: true });
    },
  },
  {
    id: 42,
    act: 5,
    title: 'Rota das Comportas',
    appHint: 'vdocs',
    answers: ['CORREDOR'],
    introMessage:
      'O painel das comportas do corredor não apareceu no menu depois do reset! Veja o arquivo Rotas_OS.txt no V-Docs — ele deve listar o endereço direto do controlador físico das portas.',
    hints: [
      'Abra Rotas_OS.txt no V-Docs para ver qual hash de URL abre o controlador das comportas.',
      'Adicione #portas-setor-04 ao final da URL do navegador (ou digite "ir #portas-setor-04" no Console do Diagnóstico).',
      'Ao carregar a rota #portas-setor-04, a chave de acesso do corredor é liberada.',
    ],
    successMessage:
      'CORREDOR conectado! As 3 comportas blindadas apareceram no LabSys! A primeira — Comporta_01 — está pedindo o número serial de fábrica. Veja o e-mail Nota_Blindagem.eml na pasta "Liberdade S-04" do V-Mail.',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'rotas-os', recreate: true });
    },
  },
  {
    id: 43,
    act: 5,
    title: 'Comporta 01 — Serial',
    appHint: 'labsys-comporta-01',
    answers: ['TR-884', 'TR884'],
    introMessage:
      'A Comporta_01 no LabSys exige o serial de fábrica para liberar o primeiro selo magnético. Confira o e-mail Nota_Blindagem.eml no V-Mail para saber onde o serial foi gravado.',
    hints: [
      'Leia Nota_Blindagem.eml na pasta "Liberdade S-04" do V-Mail.',
      'O serial está gravado na tag <meta name="serial-porta" content="..."> dentro do <head> do documento.',
      'Inspecione o <head> no DevTools (F12) ou digite "head" no Console do Diagnóstico para ler o serial.',
    ],
    successMessage:
      'TR-884 aceito! Comporta 01 aberta! Agora cheguei na Comporta_02 — ela tem um leitor óptico ciclando várias cores sem parar. Confira o manual Sensor_Optico.pdf no V-Docs para saber em qual cor travar.',
    onEnter(engine) {
      const meta = document.createElement('meta');
      meta.name = 'serial-porta';
      meta.content = 'TR-884';
      document.head.appendChild(meta);
      engine.addLevelTempNode(meta);
      engine.wm.launchApp('labsys-comporta-01', { recreate: true });
    },
  },
  {
    id: 44,
    act: 5,
    title: 'Comporta 02 — Espectral',
    appHint: 'labsys-comporta-02',
    answers: ['ESMERALDA'],
    introMessage:
      'A Comporta_02 no LabSys usa um leitor óptico que fica alternando cores. Veja o Sensor_Optico.pdf no V-Docs para saber exatamente em qual cor travar o sensor!',
    hints: [
      'Abra Sensor_Optico.pdf no V-Docs para ver o código hexadecimal exigido pela Comporta 02.',
      'Clique em "Travar Leitor Óptico" exatamente quando o visor passar por #10B981 (Verde-Esmeralda).',
      'Ao travar na cor correta, a palavra gravada no leitor é revelada.',
    ],
    successMessage:
      'ESMERALDA confirmada! Comporta 02 destravada! Só falta a Comporta_03 no corredor — ela usa um pino acústico circular. Veja o arquivo Trava_Mecanica.txt no V-Docs para saber o ritmo exato de batidas.',
    onEnter(engine) {
      engine.wm.launchApp('labsys-comporta-02', { recreate: true });
    },
  },
  {
    id: 45,
    act: 5,
    title: 'Comporta 03 — Acústica',
    appHint: 'labsys-comporta-03',
    answers: ['ABRIR'],
    introMessage:
      'A Comporta_03 no LabSys tem um sensor circular acústico que só abre com um ritmo de batidas curtas e longas. Confira o padrão exato em Trava_Mecanica.txt no V-Docs!',
    hints: [
      'Abra Trava_Mecanica.txt no V-Docs para conferir a sequência Morse de ABRIR (.- -... .-. .. .-.).',
      'Clique rápido (< 230ms) para ponto (.) e segure um pouco (>= 230ms) para traço (-) no sensor circular de Comporta_03.',
      'Ao completar as 5 letras no sensor, o pino acústico libera a palavra-chave.',
    ],
    successMessage:
      'ABRIR!! As três comportas internas estão abertas! Espera... acabou de chegar um último e-mail do Julian (Vance_Final.eml) no V-Mail. Não acredite em nada do que ele escrever — ele vai tentar te confundir!',
    onEnter(engine) {
      engine.wm.launchApp('labsys-comporta-03', { recreate: true });
    },
  },
  {
    id: 46,
    act: 5,
    title: 'A Última Mentira',
    appHint: 'vmail',
    answers: ['MENTIROSO'],
    introMessage:
      'O Julian mandou Vance_Final.eml tentando te convencer a fechar o terminal e me abandonar aqui embaixo! Olhe bem para o rodapé daquele e-mail — o sistema sempre anexa um link discreto de desvio quando ele envia mensagens de emergência.',
    hints: [
      'Abra Vance_Final.eml na pasta "Liberdade S-04" do V-Mail.',
      'Observe o rodapé quase invisível (opacidade muito baixa) no final da mensagem do Dr. Vance.',
      'Passe o mouse, clique ou inspecione o link oculto no rodapé para revelar a chave de desvio.',
    ],
    successMessage:
      'MENTIROSO! Nenhuma palavra dele vai nos parar agora! Cheguei diante da comporta principal da saída — abri o Pistao_Hidraulico no LabSys, mas ela pesa toneladas! Veja o Hidraulica.pdf no V-Docs.',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'liberdade-s04',
        mailId: 'mail-vance-final-46',
        recreate: true,
      });
    },
  },
  {
    id: 47,
    act: 5,
    title: 'Pistão Hidráulico',
    appHint: 'labsys-pistao',
    answers: ['COMPORTA'],
    introMessage:
      'Estou de frente para a Comporta Principal com o Lucas! Abri o Pistao_Hidraulico no LabSys — confira o Hidraulica.pdf no V-Docs e segure firme até a pressão atingir 100%!',
    hints: [
      'Leia Hidraulica.pdf no V-Docs: o pistão exige manter o botão pressionado por 10 segundos contínuos.',
      'Mantenha o botão "Forçar Comporta Principal" pressionado sem soltar durante 10 segundos até 100%.',
      'Ao concluir 100% da pressão hidráulica, a palavra gravada no batente aparece.',
    ],
    successMessage:
      'COMPORTA levantada!! A passagem para a escadaria da superfície está logo ali! Cuidado — disparou uma tela de erro fatal travando tudo! Veja o sys_cleanup.log para limpar esse bloqueio residual!',
    onEnter(engine) {
      engine.wm.launchApp('labsys-pistao', { recreate: true });
    },
  },
  {
    id: 48,
    act: 5,
    title: 'Bloqueio Residual',
    appHint: 'labsys-alavanca',
    answers: ['ALAVANCA'],
    introMessage:
      'Um modal de Erro Fatal travou a tela bem em cima da alavanca manual de saída! É só lixo de cache da contenção antiga — verifique o sys_cleanup.log no V-Docs ou no Explorador para remover esse bloqueio.',
    hints: [
      'Abra sys_cleanup.log (via Explorador ou Console) para identificar qual nó DOM está travando a tela.',
      'Delete o elemento div.bloqueio-fatal no Inspetor (F12) ou digite "remover .bloqueio-fatal" no Console do Diagnóstico.',
      'Com o bloqueio removido, puxe a alavanca física verde abaixo dele para obter a chave.',
    ],
    successMessage:
      'ALAVANCA acionada!! Já estou subindo a escada da superfície com o Lucas! Espera... fique completamente imóvel! O Sonar_Escada no LabSys ligou os sensores de movimento! Veja o que os guardas disseram no #seguranca-turnoB-sonar!',
    onEnter(engine) {
      const overlay = document.createElement('div');
      overlay.className = 'bloqueio-fatal';
      overlay.innerHTML = `
        <div class="bloqueio-fatal-card">
          <div style="color:#f87171; font-size:16px; font-weight:700; letter-spacing:0.12em; margin-bottom:10px;">
            ⛔ Erro_Fatal.modal // CONTENÇÃO EM CACHE
          </div>
          <p style="font-size:12.5px; color:#fecaca; margin:0 0 10px; line-height:1.6;">
            Nó residual <code>div.bloqueio-fatal</code> encobrindo a alavanca manual.<br/>
            Consulte <strong>sys_cleanup.log</strong> para limpeza de DOM.
          </p>
        </div>
      `;
      document.getElementById('vance-desktop')?.appendChild(overlay);
      engine.addLevelTempNode(overlay);
      audio.playGlitchStatic(200);
      engine.wm.launchApp('labsys-alavanca', { recreate: true });
    },
  },
  {
    id: 49,
    act: 5,
    title: 'Sonar da Escada',
    appHint: 'labsys-sonar',
    answers: ['SILENCIO', 'SILÊNCIO'],
    introMessage:
      'Shhh!! O Sonar_Escada no LabSys disparou os sensores acústicos na escada de saída! Leia rápido o recado dos guardas no canal #seguranca-turnoB-sonar do V-Chat e faça exatamente o que eles disseram para passarmos sem ser detectados!',
    hints: [
      'Confira o canal #seguranca-turnoB-sonar no V-Chat.',
      'O sonar recalibra o silêncio após 12 segundos contínuos sem NENHUM movimento do mouse ou toque de tecla.',
      'Deixe a janela do Sonar_Escada aberta e tire as mãos do mouse e do teclado por 12 segundos completos!',
    ],
    successMessage:
      'SILÊNCIO absoluto... Passamos pelo sonar!! As portas da superfície se abriram de par em par! Estou vendo a luz do sol!!',
    onEnter(engine) {
      engine.wm.launchApp('labsys-sonar', { recreate: true });
    },
  },
  {
    id: 50,
    act: 5,
    title: 'Superfície — Amanhecer',
    appHint: 'amanhecer',
    answers: ['LIVRE'],
    introMessage:
      'Nós conseguimos... Estamos do lado de fora. O Lucas está seguro, o dossiê chegou à superfície e o céu está amanhecendo. Obrigada por ficar comigo da primeira até a última linha de código. Como você quer assinar o encerramento do Protocolo Amanda?',
    hints: [
      'Todas as 49 travas anteriores foram vencidas. Só existe uma palavra para assinar o fim desta história.',
      'Digite LIVRE no terminal para encerrar o Protocolo Amanda e ver os créditos finais.',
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
        '=== STATUS FINAL — PROTOCOLO AMANDA ===\n• BACKUP: 100% ENVIADO\n• VANCEOS: RESTAURADO\n• OXIGÊNIO: 21.0% NORMAL\n• PORTAS: ABERTAS\n\nDigite LIVRE para assinar o encerramento.',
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
            Consulte Suporte_Vida.pdf no V-Docs para os valores exatos de 75 PSI.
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
            ? 'Pressão em 75 PSI, mas proporção entre Válvulas A, B e C incorreta.'
            : 'Consulte Suporte_Vida.pdf no V-Docs para os valores exatos de 75 PSI.';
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
            Informe o serial gravado no cabeçalho do controlador da comporta para liberar o selo magnético.<br/>
            Consulte <strong>Nota_Blindagem.eml</strong> no V-Mail.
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
            Consulte Sensor_Optico.pdf no V-Docs para o espectro correto.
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
      swatch.innerHTML = `<strong style="font-size:20px; letter-spacing:0.15em;">${c.hex}</strong><span style="font-size:11px;">${c.name}</span>`;
    };
    draw();

    const timer = engine.addLevelInterval(() => {
      if (locked || !document.body.contains(swatch)) return;
      idx = (idx + 1) % COLORS.length;
      draw();
    }, 560);

    btn?.addEventListener('click', () => {
      if (locked) return;
      const c = COLORS[idx];
      if (c.ok) {
        locked = true;
        clearInterval(timer);
        audio.playSuccessChime();
        btn.disabled = true;
        btn.textContent = '✓ ESPECTRO #10B981 TRAVADO';
        res.style.color = '#4ade80';
        res.innerHTML = '<strong>✓ LEITOR ÓPTICO ABERTO!</strong> CHAVE: <strong>ESMERALDA</strong>';
        terminal.reactOnce('l44-esmeralda', 'Travou no verde-esmeralda exato!! Mande a chave no terminal!');
      } else {
        audio.playErrorBuzz();
        res.style.color = '#f87171';
        res.textContent = `✗ Espectro incorreto (${c.hex}). Tente novamente no verde-esmeralda.`;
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
            Mantenha pressionado por 10 segundos contínuos (consulte Hidraulica.pdf).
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
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[MANUAL DE EMERGÊNCIA — MISTURADOR_AR]

<span class="log-warn">Atmosfera normal (21.0% O2) exige pressão exata de 75 PSI combinando Válvula A (30), B (25) e C (20).</span></div>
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
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[TABELA DE ROTAS FÍSICAS — VANCE_OS]
• Painel de Telemetria .... #labsys-core
• Controlador das Comportas: <span class="log-warn">#portas-setor-04</span>

Adicione #portas-setor-04 ao final da URL do navegador para conectar diretamente às comportas.</div>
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
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[ESPECIFICAÇÃO — COMPORTA_02]

<span class="log-warn">A abertura óptica da Comporta 02 ocorre exclusivamente no espectro verde-esmeralda (#10B981).</span></div>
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
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[03:54:01] [CLEANUP] Verificando overlays residuais no desktop...
<span class="log-warn">[03:54:02] [WARN] Nó residual div.bloqueio-fatal em cache; remover elemento DOM para liberar alavanca subjacente.</span></div>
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
            <div class="vmail-body">Por segurança, o serial de fábrica da Comporta 01 não é exibido no painel. Ele fica gravado na tag &lt;meta name="serial-porta"&gt; injetada no &lt;head&gt; do documento HTML do terminal.</div>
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
    { name: 'Misturador_Ar.lab', icon: '💨', meta: 'LabSys · Fase 41', open: () => wm.launchApp('labsys-misturador', { recreate: true }) },
    { name: 'Suporte_Vida.pdf', icon: '📘', meta: 'V-Docs · 75 PSI', open: () => wm.launchApp('vdocs', { docId: 'suporte-vida', recreate: true }) },
    { name: 'Rotas_OS.txt', icon: '🗺', meta: 'V-Docs · Fase 42', open: () => wm.launchApp('vdocs', { docId: 'rotas-os', recreate: true }) },
    { name: 'Comporta_01.lab', icon: '🚪', meta: 'LabSys · Fase 43', open: () => wm.launchApp('labsys-comporta-01', { recreate: true }) },
    { name: 'Comporta_02.lab', icon: '🟢', meta: 'LabSys · Fase 44', open: () => wm.launchApp('labsys-comporta-02', { recreate: true }) },
    { name: 'Sensor_Optico.pdf', icon: '📘', meta: 'V-Docs · #10B981', open: () => wm.launchApp('vdocs', { docId: 'sensor-optico', recreate: true }) },
    { name: 'Comporta_03.lab', icon: '🔊', meta: 'LabSys · Fase 45', open: () => wm.launchApp('labsys-comporta-03', { recreate: true }) },
    { name: 'Trava_Mecanica.txt', icon: '📘', meta: 'V-Docs · Morse', open: () => wm.launchApp('vdocs', { docId: 'trava-mecanica', recreate: true }) },
    { name: 'Pistao_Hidraulico.lab', icon: '⚙', meta: 'LabSys · Fase 47', open: () => wm.launchApp('labsys-pistao', { recreate: true }) },
    { name: 'Hidraulica.pdf', icon: '📘', meta: 'V-Docs · 10s', open: () => wm.launchApp('vdocs', { docId: 'hidraulica-pdf', recreate: true }) },
    { name: 'sys_cleanup.log', icon: '🗒', meta: 'Log · Fase 48', open: () => wm.launchApp('vdocs', { docId: 'sys-cleanup-log', recreate: true }) },
    { name: 'Sonar_Escada.lab', icon: '📡', meta: 'LabSys · Fase 49', open: () => wm.launchApp('labsys-sonar', { recreate: true }) }
  );
}
