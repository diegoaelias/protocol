/**
 * VANCE PROTOCOL — Ato IV: "O Reset de Fábrica" (Fases 31–40)
 * Transmissão externa do backup e execução de `vanceos --factory-reset`,
 * atualizando o estágio [2] RESET DE FÁBRICA para EXECUTADO na Fase 40.
 * REGRA NARRATIVA: Amanda permanece estritamente narrativa; todas as pistas
 * técnicas vivem nos documentos, e-mails, chats e logs do VanceOS.
 */

import { audio } from '../audio.js';

// ============================================================================
// DEFINIÇÃO DAS 10 FASES DO ATO IV (Fases 31–40)
// ============================================================================
export const ACT4_LEVELS = [
  {
    id: 31,
    act: 4,
    title: 'Prontuário de Amanda',
    introMessage:
      'Enquanto o barramento reiniciava, vi um registro clínico com o MEU próprio nome... Ele indica que eu fui submetida a uma sedação noturna sem saber. Preciso confirmar o dia e mês exatos (4 dígitos) em que isso aconteceu cruzando minhas anotações pessoais com os registros da clínica.',
    hints: [
      'Há uma lacuna de memória relatada em março nas anotações pessoais da Amanda.',
      'Cruze essa lacuna com os avisos antigos enviados pela ala clínica.',
    ],
    successMessage:
      '12/03... Eu achei que tinha sido só uma queda de pressão naquela madrugada. Eles me sedaram dentro do próprio laboratório! Preciso confirmar o primeiro nome de quem assinou minha internação.',
  },
  {
    id: 32,
    act: 4,
    title: 'Câmera do Corredor',
    introMessage:
      'A gravação daquela madrugada mostra alguém assinando minha prancheta no corredor, mas a lâmpada estava queimada e a imagem está escura e distante demais para ler o crachá.',
    hints: [
      'Os guardas do turno da manhã já comentaram sobre a lâmpada queimada desse corredor.',
      'Tente compensar a escuridão e aproximar a imagem no visualizador do laboratório.',
    ],
    successMessage:
      'JULIAN... Ele olhou nos meus olhos no dia seguinte como se nada tivesse acontecido. Encontrei um fragmento despejado na lixeira do servidor cheio de pares de números e letras — preciso decifrar qual era o alvo real do experimento.',
  },
  {
    id: 33,
    act: 4,
    title: 'Bytes na Lixeira',
    introMessage:
      'Recuperaram um fragmento da lixeira do servidor com sete pares de códigos hexadecimais. Preciso da palavra traduzida para registrar o verdadeiro alvo neural do experimento.',
    hints: [
      'Cada par hexadecimal corresponde a uma letra maiúscula na tabela ASCII padrão.',
      'Há uma tabela de referência arquivada entre os documentos técnicos.',
    ],
    successMessage:
      'MEMÓRIA... Era isso desde o primeiro dia: apagar e reescrever memórias sob encomenda. Espera — o teclado do painel externo travou e só sobrou uma sequência numérica no discador de emergência!',
  },
  {
    id: 34,
    act: 4,
    title: 'Discador de Emergência',
    introMessage:
      'O teclado alfabético do painel externo travou e só restou uma sequência de sete dígitos no discador de emergência. Os técnicos antigos usavam o padrão de letras de telefone para enviar palavras por lá.',
    hints: [
      'Cada número de 2 a 9 em um teclado telefônico representa um grupo de três ou quatro letras.',
      'Consulte a documentação de telecomunicações de emergência nos arquivos.',
    ],
    successMessage:
      'RESGATE! Canal de emergência aberto! Agora preciso energizar a antena externa na placa lógica do laboratório para transmitir o dossiê para a superfície.',
  },
  {
    id: 35,
    act: 4,
    title: 'Placa Lógica da Antena',
    introMessage:
      'A antena externa está sem energia porque os três indicadores da placa lógica estão apagados. Preciso descobrir qual combinação de chaves acende as três saídas verdes ao mesmo tempo.',
    hints: [
      'Cada saída da placa responde a uma regra clássica de lógica digital (E, OU e OU-Exclusivo).',
      'Consulte o esquema técnico da eletrônica nos documentos do laboratório e calcule os estados.',
    ],
    successMessage:
      'TRANSMISSOR energizado!! A antena da superfície respondeu ao pulso! Mas ela precisa do setor exato de saída na superfície — há uma foto de drone da escotilha, mas sem nenhuma placa pintada nela.',
  },
  {
    id: 36,
    act: 4,
    title: 'Setor de Saída',
    introMessage:
      'A antena precisa da identificação do setor de saída na superfície para alinhar o feixe. A fotografia externa da escotilha não mostra nenhum letreiro visível, mas câmeras de drone sempre embutem metadados na captura.',
    hints: [
      'Verifique os registros do leitor de metadados de imagem nos logs do sistema.',
      'Inspecione os atributos ocultos do elemento da foto da escotilha.',
    ],
    successMessage:
      'NORTE 04 travado na antena! Sinal externo em 98%! Agora chegou uma assinatura cifrada para o pacote do kernel — o remetente deixou apenas uma pista sobre qual nome usar como chave.',
  },
  {
    id: 37,
    act: 4,
    title: 'Chave do Kernel',
    introMessage:
      'O pacote do kernel exige uma assinatura decifrada a partir de sete letras embaralhadas. A nota diz apenas que a chave da cifra é o primeiro nome da cobaia S-07.',
    hints: [
      'Trata-se de uma cifra polialfabética clássica onde cada letra da chave desloca uma posição.',
      'Há um manual de decifração guardado entre os documentos técnicos.',
    ],
    successMessage:
      'VERDADE! Chave do kernel aceita! Mas o validador do túnel abriu todo embaralhado na tela e não consigo ler a palavra formada pelas letras espalhadas.',
  },
  {
    id: 38,
    act: 4,
    title: 'Falha de Layout',
    introMessage:
      'A janela de validação do túnel abriu com todas as letras soltas e tortas pela tela inteira! Parece um defeito de exibição que só funciona em telas bem estreitas.',
    hints: [
      'O depurador visual do sistema registrou em qual largura de tela o layout volta a se alinhar.',
      'Experimente reduzir bastante a largura da janela do navegador.',
    ],
    successMessage:
      'BRECHA confirmada! O túnel de saída abriu! Agora preciso empacotar e disparar o dossiê completo para fora da estação cruzando os três pilares centrais que descobrimos.',
  },
  {
    id: 39,
    act: 4,
    title: 'Empacotador do Dossiê',
    introMessage:
      'Chegou a hora de enviar todas as provas para a superfície! O empacotador exige confirmar os três pilares da nossa investigação: o codinome do projeto, o primeiro nome da cobaia principal e a sigla da financiadora.',
    hints: [
      'Revise as três grandes descobertas dos primeiros atos: Projeto, Cobaia S-07 e Financiadora.',
      'Preencha os três campos no empacotador de backup para disparar a transmissão.',
    ],
    successMessage:
      'DOSSIÊ TRANSMITIDO PARA A SUPERFÍCIE!! As provas estão fora do alcance do Julian! Agora só falta o golpe final: disparar o reset de fábrica do VanceOS para revogar o controle dele!',
  },
  {
    id: 40,
    act: 4,
    title: 'Factory Reset',
    introMessage:
      'O módulo de reset de fábrica está na frente dos meus olhos, mas o botão de execução está cinza e travado! Alguém da equipe de desenvolvimento deixou um bloqueio de segurança nesse controle.',
    hints: [
      'Um desenvolvedor comentou nas conversas internas por que travou o botão de reset contra cliques acidentais.',
      'Controles desabilitados na camada de interface podem ser reativados diretamente na estrutura da página.',
    ],
    successMessage:
      'RESTAURADO!! O controle do Dr. Julian Vance foi revogado e o estágio [2] RESET DE FÁBRICA foi concluído! Agora só falta normalizar o oxigênio e abrir as comportas físicas no Ato V!',
  },
];

// ============================================================================
// REGISTRO DOS APPS, E-MAILS, CHATS, DOCUMENTOS E LOGS DO ATO IV
// ============================================================================
export function registerAct4Extensions(engine) {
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
  // APP 1: CCTV_Corredor (LabSys — Fase 32: Brilho + Zoom -> JULIAN)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-cctv', () => {
    const win = wm.createWindow({
      id: 'labsys-cctv',
      title: 'LabSys — CCTV_Corredor (12/03 01:42)',
      icon: '📹',
      width: 560,
      height: 415,
      content: `
        <div class="app-main" style="padding:14px; gap:12px;">
          <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:11px;">
            <span>● REC // CORREDOR CLÍNICA S-04</span>
            <span style="color:var(--os-text-muted);">12/03 01:42:18</span>
          </div>

          <div class="cctv-viewport">
            <div id="cctv-scene" class="cctv-scene">
              <div class="cctv-figure">
                <div class="cctv-head"></div>
                <div class="cctv-coat">
                  <div class="cctv-badge">
                    <span class="cctv-badge-org">VANCE</span>
                    <strong class="cctv-badge-name">JULIAN</strong>
                  </div>
                </div>
              </div>
              <div class="cctv-clipboard">FICHA INTERNAÇÃO: A. SALLES</div>
            </div>
          </div>

          <div class="slider-panel" style="width:100%;">
            <div class="slider-group">
              <div class="slider-head"><span>BRILHO DA CÂMERA</span><span id="cctv-bri-val">18%</span></div>
              <input id="cctv-bri" type="range" min="10" max="260" value="18" />
            </div>
            <div class="slider-group">
              <div class="slider-head"><span>ZOOM ÓPTICO (CRACHÁ)</span><span id="cctv-zoom-val">1.0x</span></div>
              <input id="cctv-zoom" type="range" min="100" max="360" value="100" />
            </div>
          </div>
        </div>
      `,
    });

    const scene = win.contentEl.querySelector('#cctv-scene');
    const briSlider = win.contentEl.querySelector('#cctv-bri');
    const zoomSlider = win.contentEl.querySelector('#cctv-zoom');
    const briVal = win.contentEl.querySelector('#cctv-bri-val');
    const zoomVal = win.contentEl.querySelector('#cctv-zoom-val');

    const updateCctv = () => {
      const b = Number(briSlider.value);
      const z = Number(zoomSlider.value) / 100;
      briVal.textContent = `${b}%`;
      zoomVal.textContent = `${z.toFixed(1)}x`;
      scene.style.filter = `brightness(${b}%) contrast(115%)`;
      scene.style.transform = `scale(${z})`;

      if (b >= 130 && z >= 2.2) {
        terminal.reactOnce(
          'l32-badge-seen',
          'Eu consigo ler o crachá dele agora!! Foi ele mesmo que assinou minha internação!'
        );
      }
    };

    briSlider?.addEventListener('input', updateCctv);
    zoomSlider?.addEventListener('input', updateCctv);
    updateCctv();

    return win;
  });

  // --------------------------------------------------------------------------
  // APP 2: Placa_Logica (LabSys — Fase 35: AND, OR, XOR -> TRANSMISSOR)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys-placa-logica', () => {
    // 4 chaves binárias (A, B, C, D) -> LED1 = A AND B, LED2 = B OR C, LED3 = C XOR D
    // Solução: A=1, B=1, e (C=1, D=0) OU (C=0, D=1) acendem os 3 LEDs verdes!
    const sw = { A: 0, B: 0, C: 0, D: 0 };

    const win = wm.createWindow({
      id: 'labsys-placa-logica',
      title: 'LabSys — Placa_Logica (Antena Externa)',
      icon: '🔌',
      width: 560,
      height: 400,
      content: `
        <div class="app-main" style="padding:14px; gap:12px;">
          <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
            Configure as chaves de entrada (0/1) para acender os 3 LEDs de saída (AND, OR, XOR):
          </div>

          <div class="logic-switches-row">
            ${['A', 'B', 'C', 'D']
              .map(
                (k) => `
              <button class="logic-switch-btn" data-sw="${k}" type="button">
                <span>ENTRADA ${k}</span>
                <strong class="sw-val">0</strong>
              </button>`
              )
              .join('')}
          </div>

          <div class="logic-gates-row">
            <div class="logic-gate-card" id="gate-and">
              <div class="gate-name">PORTA 1: A AND B</div>
              <div class="gate-led" id="led-and"></div>
              <div class="gate-out">SAÍDA: 0</div>
            </div>
            <div class="logic-gate-card" id="gate-or">
              <div class="gate-name">PORTA 2: B OR C</div>
              <div class="gate-led" id="led-or"></div>
              <div class="gate-out">SAÍDA: 0</div>
            </div>
            <div class="logic-gate-card" id="gate-xor">
              <div class="gate-name">PORTA 3: C XOR D</div>
              <div class="gate-led" id="led-xor"></div>
              <div class="gate-out">SAÍDA: 0</div>
            </div>
          </div>

          <div id="logic-result-box" class="log-viewer-box" style="min-height:54px;">
            ANTENA EXTERNA: DESENERGIZADA (0/3 LEDs ativos)
          </div>
        </div>
      `,
    });

    const resBox = win.contentEl.querySelector('#logic-result-box');

    const evaluate = () => {
      const outAnd = sw.A && sw.B ? 1 : 0;
      const outOr = sw.B || sw.C ? 1 : 0;
      const outXor = sw.C !== sw.D ? 1 : 0;

      const setGate = (id, val) => {
        const card = win.contentEl.querySelector(`#${id}`);
        if (!card) return;
        card.classList.toggle('lit', val === 1);
        card.querySelector('.gate-out').textContent = `SAÍDA: ${val}`;
      };

      setGate('gate-and', outAnd);
      setGate('gate-or', outOr);
      setGate('gate-xor', outXor);

      const count = outAnd + outOr + outXor;
      if (count === 3) {
        audio.playSuccessChime();
        resBox.style.color = '#4ade80';
        resBox.innerHTML = `
          <strong>✓ 3/3 LEDs VERDES — ANTENA EXTERNA ENERGIZADA!</strong><br/>
          CHAVE DE ATIVAÇÃO DO SINAL: <strong>TRANSMISSOR</strong>
        `;
        terminal.reactOnce(
          'l35-logic-ok',
          'Todos os 3 LEDs verdes acenderam!! A antena está energizada — envie a chave no terminal!'
        );
      } else {
        resBox.style.color = '';
        resBox.textContent = `ANTENA EXTERNA: DESENERGIZADA (${count}/3 LEDs ativos)`;
      }
    };

    win.contentEl.querySelectorAll('.logic-switch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.sw;
        sw[k] = sw[k] ? 0 : 1;
        btn.classList.toggle('on', sw[k] === 1);
        btn.querySelector('.sw-val').textContent = String(sw[k]);
        audio.playKeyClick(sw[k] ? 180 : -80);
        evaluate();
      });
    });

    evaluate();
    return win;
  });

  // --------------------------------------------------------------------------
  // APP 3: Layout_Bug (Fase 38 — @media (max-width: 480px) + resize -> BRECHA)
  // --------------------------------------------------------------------------
  wm.registerApp('layout-bug', () => {
    const win = wm.createWindow({
      id: 'layout-bug',
      title: 'Layout_Bug — Validador de Túnel',
      icon: '📐',
      width: 520,
      height: 310,
      content: `
        <div class="app-main" style="padding:14px; gap:10px;">
          <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:11px;">
            <span>DIAGNÓSTICO DE VIEWPORT</span>
            <span id="layout-bug-width" style="color:#f87171; font-weight:700;">${window.innerWidth}px (alvo: &lt; 480px)</span>
          </div>

          <div class="layout-bug-arena" id="layout-bug-arena">
            <div class="layout-bug-letters">
              <span class="lb-char" data-idx="0">B</span>
              <span class="lb-char" data-idx="1">R</span>
              <span class="lb-char" data-idx="2">E</span>
              <span class="lb-char" data-idx="3">C</span>
              <span class="lb-char" data-idx="4">H</span>
              <span class="lb-char" data-idx="5">A</span>
            </div>
          </div>

          <div style="font-size:11px; color:var(--os-text-muted);">
            Consulte <strong>css_debug.log</strong> para entender o alinhamento responsivo.
          </div>
        </div>
      `,
    });

    const widthEl = win.contentEl.querySelector('#layout-bug-width');
    const arena = win.contentEl.querySelector('#layout-bug-arena');
    let alignedOnce = false;

    const onResize = () => {
      const w = window.innerWidth;
      const narrow = w <= 480;
      arena?.classList.toggle('aligned', narrow);
      if (widthEl) {
        widthEl.textContent = narrow ? `${w}px — ALINHADO!` : `${w}px (alvo: < 480px)`;
        widthEl.style.color = narrow ? '#4ade80' : '#f87171';
      }
      if (narrow && !alignedOnce) {
        alignedOnce = true;
        audio.playSuccessChime();
        terminal.reactOnce(
          'l38-brecha',
          'As letras finalmente se alinharam!! Dá pra ler perfeitamente a palavra agora!'
        );
      }
    };

    engine.addLevelListener(window, 'resize', onResize);
    onResize();

    return win;
  });

  // --------------------------------------------------------------------------
  // APP 4: factory_reset.html (Fase 40 — remover atributo disabled -> RESTAURADO)
  // --------------------------------------------------------------------------
  wm.registerApp('factory-reset-html', () => {
    const win = wm.createWindow({
      id: 'factory-reset-html',
      title: 'factory_reset.html — vanceos --factory-reset',
      icon: '⚠',
      width: 540,
      height: 330,
      content: `
        <div class="app-main" style="padding:18px; gap:14px;">
          <div style="font-family:var(--font-mono); font-size:13px; color:#f87171; font-weight:700;">
            VANCE_OS // EXECUÇÃO DE RESET DE FÁBRICA (--factory-reset)
          </div>
          <p style="font-size:12px; color:var(--os-text-muted); margin:0; line-height:1.6;">
            Este comando revoga imediatamente todas as credenciais administrativas do Dr. Julian Vance e restaura o controle local do Setor 04.
          </p>

          <div style="padding:14px; background:rgba(15,23,42,0.7); border:1px solid #334155; text-align:center;">
            <button id="btn-executar-factory-reset" class="factory-reset-btn" disabled type="button">
              EXECUTAR FACTORY RESET
            </button>
          </div>

          <div id="factory-reset-output" class="log-viewer-box" style="min-height:58px;">
            [LOCKED] Botão de execução inativo nesta sessão corporativa.
          </div>
        </div>
      `,
    });

    const btn = win.contentEl.querySelector('#btn-executar-factory-reset');
    const out = win.contentEl.querySelector('#factory-reset-output');

    btn?.addEventListener('click', () => {
      if (btn.disabled) return;
      audio.playHydraulicPiston();
      btn.textContent = '✓ VANCEOS --FACTORY-RESET EXECUTADO!';
      btn.classList.add('done');
      out.style.color = '#4ade80';
      out.innerHTML = `
        <strong>[vanceos --factory-reset :: SUCESSO]</strong><br/>
        Privilégios do Dr. Julian Vance revogados!<br/>
        CHAVE FINAL DO RESET: <strong>RESTAURADO</strong>
      `;
      diagnostics.log('[FACTORY-RESET] vanceos --factory-reset executado -> RESTAURADO', 'success');
      terminal.reactOnce(
        'l40-reset',
        'VOCÊ CONSEGUIU!! O Reset de Fábrica foi disparado e a chave final apareceu ali!'
      );
    });

    return win;
  });

  // --------------------------------------------------------------------------
  // V-DOCS: Documentos, Manuais e Logs do Ato IV
  // --------------------------------------------------------------------------
  engine.appExtensions.docItems.push(
    // FASE 31: Diario_Amanda.doc
    {
      id: 'diario-amanda',
      label: 'Diario_Amanda.doc',
      pathName: 'Diario_Amanda.doc',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Diario_Amanda.doc — Notas Pessoais</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Dra. Amanda Salles // Registros de Março
              </div>
            </div>
            <span class="vdoc-doc-stamp">PESSOAL</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.75;">10/03 — Tudo normal na revisão dos sensores da Ala B.
11/03 — Julian me chamou tarde da noite para revisar um lote novo na Clínica S-04.
<span class="log-warn">[LACUNA — DIA ??/03]: Não me lembro de absolutamente nada entre 01h e 07h. Acordei no alojamento com dor de cabeça e cheiro de sedativo.</span>
13/03 — Perguntei ao Julian sobre ontem, ele disse que eu apenas desmaiei de cansaço.</div>
        `;
      },
    },

    // FASE 33 (Pista diegética): Tabela_Hex.txt
    {
      id: 'tabela-hex',
      label: 'Tabela_Hex.txt',
      pathName: 'Tabela_Hex.txt',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Tabela_Hex.txt — Referência ASCII Hexadecimal</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Conversão Hex -> Caractere (Maiúsculas)
              </div>
            </div>
            <span class="vdoc-doc-stamp">HEX ASCII</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">41 = A   42 = B   43 = C   44 = D   45 = E   46 = F
47 = G   48 = H   49 = I   4A = J   4B = K   4C = L
4D = M   4E = N   4F = O   50 = P   51 = Q   52 = R
53 = S   54 = T   55 = U   56 = V   57 = W   58 = X
59 = Y   5A = Z</div>
        `;
      },
    },

    // FASE 34 (Pista diegética): Manual_T9.pdf
    {
      id: 'manual-t9',
      label: 'Manual_T9.pdf',
      pathName: 'Manual_T9.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Manual_T9.pdf — Padrão Numérico Telefônico (T9)</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Telecomunicações de Emergência // Subsolo 04
              </div>
            </div>
            <span class="vdoc-doc-stamp">PADRÃO T9</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.75;">[MAPEAMENTO T9 — TECLADO NUMÉRICO]
2 = A B C
3 = D E F
4 = G H I
5 = J K L
6 = M N O
7 = P Q R S
8 = T U V
9 = W X Y Z

Para decodificar uma sequência do Discador, escolha uma letra válida de cada tecla para formar a palavra em português.</div>
        `;
      },
    },

    // FASE 35 (Pista diegética): Esquema_Portas.pdf
    {
      id: 'esquema-portas',
      label: 'Esquema_Portas.pdf',
      pathName: 'Esquema_Portas.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Esquema_Portas.pdf — Lógica Digital da Antena</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Engenharia Eletrônica // LabSys
              </div>
            </div>
            <span class="vdoc-doc-stamp">PORTAS</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[TABELA-VERDADE — PLACA_LOGICA]

• PORTA 1 (A AND B): acende (1) somente se A = 1 E B = 1.
• PORTA 2 (B OR C):  acende (1) se B = 1 OU C = 1 (ou ambos).
• PORTA 3 (C XOR D): acende (1) somente se C e D forem DIFERENTES (1 e 0, ou 0 e 1).

Objetivo: Acender os 3 LEDs verdes simultaneamente na Placa_Logica (LabSys).</div>
        `;
      },
    },

    // FASE 36 (Pista diegética): exif_reader.log
    {
      id: 'exif-reader-log',
      label: 'exif_reader.log',
      pathName: 'exif_reader.log',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">exif_reader.log — Extrator de Metadados de Imagem</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                /var/log/vanceos/exif_reader.log
              </div>
            </div>
            <span class="vdoc-doc-stamp">EXIF LOG</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[03:40:02] [EXIF] Analisando captura externa da escotilha.
<span class="log-warn">[03:40:03] [META] Identificação do setor preservada nos metadados do nó de imagem.</span></div>
        `;
      },
    },

    // FASE 37 (Pista diegética): Cifra_Vigenere.txt
    {
      id: 'cifra-vigenere',
      label: 'Cifra_Vigenere.txt',
      pathName: 'Cifra_Vigenere.txt',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Cifra_Vigenere.txt — Manual de Decifração</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Criptografia Polialfabética // A=0 ... Z=25
              </div>
            </div>
            <span class="vdoc-doc-stamp">VIGENÈRE</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.65;">[DECIFRAÇÃO VIGENÈRE]
Para cada letra da cifra (C) e da chave repetida (K):
  Letra original = (pos(C) - pos(K) + 26) mod 26

Alfabeto (0..25):
A=0 B=1 C=2 D=3 E=4 F=5 G=6 H=7 I=8 J=9 K=10 L=11 M=12
N=13 O=14 P=15 Q=16 R=17 S=18 T=19 U=20 V=21 W=22 X=23 Y=24 Z=25

Exemplo com chave LUCAS repetida (L U C A S L U) sobre G Y T D S O Y:
  G(6)  - L(11) + 26 = 21 -> V
  Y(24) - U(20)      =  4 -> E ...</div>
        `;
      },
    },

    // FASE 38 (Pista diegética): css_debug.log
    {
      id: 'css-debug-log',
      label: 'css_debug.log',
      pathName: 'css_debug.log',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">css_debug.log — Depurador de Interface VanceOS</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                /var/log/vanceos/css_debug.log
              </div>
            </div>
            <span class="vdoc-doc-stamp">CSS LOG</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[03:42:11] [UI] Janela Layout_Bug renderizada com sobreposição de coordenadas.
<span class="log-warn">[03:42:12] [CSS] Breakpoint compacto ativo: projeção legível apenas em viewport estreita.</span></div>
        `;
      },
    },

    // FASE 39: Empacotador_Backup.exe (SINAPSE + LUCAS + AEGIS -> DOSSIE)
    {
      id: 'empacotador-backup',
      label: 'Empacotador_Backup.exe',
      pathName: 'Empacotador_Backup.exe',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Empacotador_Backup.exe — Envio Externo de Provas</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Antena Norte 04 // Validação dos 3 Pilares do Caso
              </div>
            </div>
            <span class="vdoc-doc-stamp">TRANSMISSÃO</span>
          </div>

          <form id="packer-form" style="display:flex; flex-direction:column; gap:10px; max-width:440px;">
            <label style="font-family:var(--font-mono); font-size:11px; display:flex; flex-direction:column; gap:4px;">
              <span>1. CODINOME DO PROJETO:</span>
              <input id="pack-proj" type="text" class="formula-paste-area" style="height:36px; min-height:36px; padding:6px 10px;" placeholder="Ex: ..." />
            </label>
            <label style="font-family:var(--font-mono); font-size:11px; display:flex; flex-direction:column; gap:4px;">
              <span>2. NOME DA COBAIA S-07:</span>
              <input id="pack-subj" type="text" class="formula-paste-area" style="height:36px; min-height:36px; padding:6px 10px;" placeholder="Ex: ..." />
            </label>
            <label style="font-family:var(--font-mono); font-size:11px; display:flex; flex-direction:column; gap:4px;">
              <span>3. ORGANIZAÇÃO FINANCIADORA:</span>
              <input id="pack-fin" type="text" class="formula-paste-area" style="height:36px; min-height:36px; padding:6px 10px;" placeholder="Ex: ..." />
            </label>
            <button class="app-btn phosphor" type="submit">📡 Disparar Transmissão Externa</button>
          </form>

          <div id="packer-status" class="log-viewer-box" style="margin-top:12px;">
            Aguardando preenchimento dos 3 pilares do dossiê...
          </div>
        `;

        const form = paper.querySelector('#packer-form');
        const status = paper.querySelector('#packer-status');
        const norm = (s) =>
          String(s || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim()
            .toUpperCase();

        form?.addEventListener('submit', (e) => {
          e.preventDefault();
          const p = norm(paper.querySelector('#pack-proj')?.value);
          const s = norm(paper.querySelector('#pack-subj')?.value);
          const f = norm(paper.querySelector('#pack-fin')?.value);

          if (p === 'SINAPSE' && s === 'LUCAS' && f === 'AEGIS') {
            audio.playSuccessChime();
            status.style.color = '#4ade80';
            status.innerHTML = `
              <strong>✓ TRANSMISSÃO CONCLUÍDA PARA A SUPERFÍCIE (ANTENA NORTE 04)!</strong><br/>
              CÓDIGO DE RECEBIMENTO DO PACOTE: <strong>DOSSIE</strong>
            `;
            terminal.reactOnce(
              'l39-sent',
              'O pacote foi enviado para fora da estação!! Mande o código de confirmação no terminal!'
            );
          } else {
            audio.playErrorBuzz();
            status.style.color = '#f87171';
            status.textContent =
              '✗ Dados divergentes! Verifique o Projeto, o nome da Cobaia S-07 e a sigla da Financiadora.';
          }
        });
      },
    }
  );

  // --------------------------------------------------------------------------
  // V-MAIL: Pasta "Reset S-04" (Fases 31, 33, 36, 37)
  // --------------------------------------------------------------------------
  engine.appExtensions.mailFolders.push({
    id: 'reset-s04',
    label: 'Reset S-04',
    badgeClass: 'alert',
    mails: [
      // FASE 31: Clinica_S04 -> 1203
      {
        id: 'mail-clinica-s04-31',
        sender: 'Clínica Interna S-04 <clinica@vancebiotech.corp>',
        subject: 'Clinica_S04 // Registro de Sedação Noturna — Dra. Amanda Salles',
        date: '12/03 06:55',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Clinica_S04 // Registro de Sedação Noturna — Dra. Amanda Salles</div>
              <div class="vmail-headers">
                <span>De: Clínica Interna S-04 &lt;clinica@vancebiotech.corp&gt;</span>
                <span>Data do Procedimento: 12/03 (01:40 às 06:30)</span>
              </div>
            </div>
            <div class="vmail-body">Confirmação de procedimento confidencial na Ala Clínica S-04:

Paciente: Dra. Amanda Salles (teste cego sem consentimento)
Data exata da aplicação: 12 de Março (12/03)
Observação: Sujeito retornou ao alojamento sem recordação da madrugada.</div>
          `;
        },
      },

      // FASE 33: Lixeira.hex (4D 45 4D 4F 52 49 41 -> MEMORIA)
      {
        id: 'mail-lixeira-hex-33',
        sender: 'Lixeira do Servidor <trash@vancebiotech.corp>',
        subject: 'Lixeira.hex // Fragmento Recuperado do Projeto Sinapse',
        date: '19/04 03:39',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Lixeira.hex // Fragmento Recuperado</div>
              <div class="vmail-headers">
                <span>Arquivo: Lixeira.hex (Dump Hexadecimal ASCII)</span>
              </div>
            </div>
            <div class="vmail-body">Alvo principal do procedimento neural recuperado em formato hexadecimal:</div>
            <div class="base64-block">
              <code style="font-size:18px; letter-spacing:0.16em;">4D 45 4D 4F 52 49 41</code>
            </div>
          `;
        },
      },

      // FASE 36: Foto_Saida.jpg (data-setor="NORTE 04")
      {
        id: 'mail-foto-saida-36',
        sender: 'Drone de Perímetro <perimetro@vancebiotech.corp>',
        subject: 'ANEXO: Foto_Saida.jpg (Escotilha de Superfície)',
        date: '19/04 03:40',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">ANEXO: Foto_Saida.jpg</div>
              <div class="vmail-headers">
                <span>De: Drone de Perímetro &lt;perimetro@vancebiotech.corp&gt;</span>
              </div>
            </div>
            <div class="vmail-body">Captura externa da escotilha de emergência. Nenhuma identificação visual pintada na tampa.</div>
            <div style="margin-top:10px; padding:16px; background:#070d14; border:1px solid #1e293b; text-align:center;">
              <div
                id="foto-saida-img"
                class="foto-saida-placeholder"
                data-arquivo="Foto_Saida.jpg"
                data-setor="NORTE 04"
                data-exif="COORDS: 23.5S 46.6W // SETOR: NORTE 04"
              >
                [ IMAGEM: Foto_Saida.jpg — ESCOTILHA METÁLICA SEM SINALIZAÇÃO VISÍVEL ]
              </div>
            </div>
          `;
        },
      },

      // FASE 37: Kernel_Key.eml (GYTDSOY + chave LUCAS -> VERDADE)
      {
        id: 'mail-kernel-key-37',
        sender: 'Backup Kernel <kernel@vancebiotech.corp>',
        subject: 'Kernel_Key.eml // Assinatura Cifrada',
        date: '19/04 03:41',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Kernel_Key.eml // Assinatura Cifrada</div>
              <div class="vmail-headers">
                <span>De: Backup Kernel &lt;kernel@vancebiotech.corp&gt;</span>
              </div>
            </div>
            <div class="vmail-body">Texto cifrado da assinatura do kernel (consulte Cifra_Vigenere.txt no V-Docs):

Nota do autor: "A chave é o primeiro nome da cobaia S-07."</div>
            <div class="base64-block">
              <code style="font-size:20px; letter-spacing:0.22em;">GYTDSOY</code>
            </div>
          `;
        },
      },

      // RED HERRING (Manipulação Psicológica do Dr. Vance — Ato IV)
      {
        id: 'mail-vance-abortar-rh',
        sender: 'Controle de Suporte de Vida <life-support@vancebiotech.corp>',
        subject: 'EMERGÊNCIA // Reset de Fábrica Vai Cortar o Oxigênio!',
        date: '19/04 03:42',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">EMERGÊNCIA // Reset de Fábrica Vai Cortar o Oxigênio!</div>
              <div class="vmail-headers">
                <span>De: Controle de Suporte de Vida (Reencaminhado por J. Vance)</span>
              </div>
            </div>
            <div class="vmail-body">AVISO CRÍTICO:

Se o reset de fábrica for executado, todas as válvulas de oxigênio do Setor 04 serão fechadas permanentemente por segurança.

Digite imediatamente a chave de cancelamento no terminal para salvar Amanda:

CHAVE DE CANCELAMENTO: ABORTAR</div>
          `;
        },
      },
    ],
  });

  // --------------------------------------------------------------------------
  // V-CHAT: Canais do Ato IV (#seguranca-turnoA, #discador-emergencia, #dev-reset)
  // --------------------------------------------------------------------------
  engine.appExtensions.chatChannels.push(
    // FASE 32 (Pista diegética): #seguranca-turnoA
    {
      id: 'seguranca-turnoA',
      label: '# seguranca-turnoA',
      badge: 'CAM',
      title: '# seguranca-turnoA — Gravações CCTV',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Guarda Pires (Turno A)</span><span class="chat-time">12/03</span></div>
            <div class="chat-text">A câmera CCTV_Corredor da ala clínica ficou escura de novo por causa da lâmpada queimada.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Guarda Bento (Turno A)</span><span class="chat-time">12/03</span></div>
            <div class="chat-text">No visualizador do LabSys, se você aumentar o Brilho e puxar o Zoom dá pra ler perfeitamente o crachá de quem passou.</div>
          </div>
        `;
      },
    },

    // FASE 34: #discador-emergencia (7-3-7-4-2-8-3 -> RESGATE)
    {
      id: 'discador-emergencia',
      label: '# discador-emergencia',
      badge: 'T9',
      title: '# discador-emergencia — Discador Numérico',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Central Telefônica S-04</span><span class="chat-time">03:39</span></div>
            <div class="chat-text">Teclado alfabético bloqueado. Sequência recebida no discador numérico:</div>
            <div style="margin-top:8px; padding:12px; background:#050a08; border:1px solid #22c55e; font-size:20px; font-weight:700; letter-spacing:0.2em; color:#4ade80; text-align:center;">
              7 - 3 - 7 - 4 - 2 - 8 - 3
            </div>
          </div>
        `;
      },
    },

    // FASE 40 (Pista diegética): #dev-reset
    {
      id: 'dev-reset',
      label: '# dev-interno (Reset)',
      badge: 'DEV',
      title: '# dev-interno — Nota sobre factory_reset.html',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Tiago Mendes (Dev)</span><span class="chat-time">18/04</span></div>
            <div class="chat-text">Deixei o botão de emergência de reset bloqueado na camada visual para ninguém acionar por acidente. Quem tiver acesso à estrutura da página consegue reativá-lo sem tocar no servidor.</div>
          </div>
        `;
      },
    }
  );

  // --------------------------------------------------------------------------
  // EXPLORADOR: Atalhos dos arquivos e logs do Ato IV
  // --------------------------------------------------------------------------
  engine.appExtensions.explorerItems.push(
    { name: 'Diario_Amanda.doc', icon: '📓', meta: 'V-Docs · Pessoal', open: () => wm.launchApp('vdocs', { docId: 'diario-amanda', recreate: true }) },
    { name: 'CCTV_Corredor.lab', icon: '📹', meta: 'LabSys · Vídeo', open: () => wm.launchApp('labsys-cctv', { recreate: true }) },
    { name: 'Tabela_Hex.txt', icon: '🔢', meta: 'V-Docs · Tabela', open: () => wm.launchApp('vdocs', { docId: 'tabela-hex', recreate: true }) },
    { name: 'Manual_T9.pdf', icon: '☎', meta: 'V-Docs · Manual', open: () => wm.launchApp('vdocs', { docId: 'manual-t9', recreate: true }) },
    { name: 'Placa_Logica.lab', icon: '🔌', meta: 'LabSys · Circuito', open: () => wm.launchApp('labsys-placa-logica', { recreate: true }) },
    { name: 'Esquema_Portas.pdf', icon: '📘', meta: 'V-Docs · Lógica', open: () => wm.launchApp('vdocs', { docId: 'esquema-portas', recreate: true }) },
    { name: 'exif_reader.log', icon: '🗒', meta: 'Log · EXIF', open: () => wm.launchApp('vdocs', { docId: 'exif-reader-log', recreate: true }) },
    { name: 'Cifra_Vigenere.txt', icon: '🔐', meta: 'V-Docs · Cifra', open: () => wm.launchApp('vdocs', { docId: 'cifra-vigenere', recreate: true }) },
    { name: 'Layout_Bug.app', icon: '📐', meta: 'VanceOS · UI', open: () => wm.launchApp('layout-bug', { recreate: true }) },
    { name: 'css_debug.log', icon: '🗒', meta: 'Log · Visual', open: () => wm.launchApp('vdocs', { docId: 'css-debug-log', recreate: true }) },
    { name: 'Empacotador_Backup.exe', icon: '📡', meta: 'V-Docs · Envio', open: () => wm.launchApp('vdocs', { docId: 'empacotador-backup', recreate: true }) },
    { name: 'factory_reset.html', icon: '⚠', meta: 'Sistema · Reset', open: () => wm.launchApp('factory-reset-html', { recreate: true }) }
  );
}
