/**
 * PROTOCOLO AMANDA — Ato II: "Os Arquivos do Projeto Sinapse" (Fases 11–20)
 * Acoplado modularmente após a Fase 10.
 */

import { audio } from '../audio.js';

// ============================================================================
// DEFINIÇÃO DAS 10 FASES DO ATO II (Fases 11–20)
// ============================================================================
export const ACT2_LEVELS = [
  {
    id: 11,
    act: 2,
    title: 'Prontuário S-07',
    appHint: 'vdocs',
    answers: ['AMNESIA', 'AMNÉSIA'],
    introMessage:
      'Consegui entrar na Sala Branca... O Lucas está sedado, mas vivo. Puxei o prontuário dele (S-07) no V-Docs! O laudo oficial mente em 7 pontos quando comparado ao exame real. Clique nas 7 contradições para iluminar as iniciais da sequela!',
    hints: [
      'O prontuário "PRONTUARIO_S07" já foi aberto no V-Docs. Compare cada linha entre o Laudo Oficial e o Exame Real.',
      'Clique em todas as 7 linhas contraditórias — a primeira letra de cada linha se acende no painel superior.',
      'As 7 iniciais acesas formam o nome clínico da perda de memória.',
    ],
    successMessage:
      'AMNÉSIA... Eles estão apagando a memória dele em camadas! Espere — acabei de interceptar um e-mail codificado entre o Julian e a diretoria no V-Mail!',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'prontuario-s07', recreate: true });
    },
  },
  {
    id: 12,
    act: 2,
    title: 'Mensagem Interceptada',
    appHint: 'vmail',
    answers: ['COBAIA 07', 'COBAIA07'],
    introMessage:
      'Abri a pasta "Interceptados" no V-Mail! O Dr. Julian Vance enviou um relatório para a diretoria com um código em Base64: "Q09CQUlBIDA3". Decodifique usando atob() no Console (F12 real ou no painel [ ? F12 / DIAGNÓSTICO ]) ou no decodificador do próprio e-mail!',
    hints: [
      'Veja o e-mail "INTERCEPTADO // Diretoria AEGIS" no V-Mail.',
      'Abra o Console do navegador ou o painel [ ? F12 / DIAGNÓSTICO ] -> aba Console e digite: atob("Q09CQUlBIDA3").',
      'O resultado da decodificação Base64 identifica o sujeito principal do experimento.',
    ],
    successMessage:
      'COBAIA 07... É o código interno do Lucas no Projeto Sinapse. Eu encontrei a tomografia cerebral dele no V-Docs, mas o arquivo foi sabotado com ruído colorido — abri o exame aí pra você!',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'interceptados',
        mailId: 'mail-base64-12',
        recreate: true,
      });
    },
  },
  {
    id: 13,
    act: 2,
    title: 'Tomografia Cerebral',
    appHint: 'vdocs',
    answers: ['HIPOCAMPO'],
    introMessage:
      'Abri a Tomografia Cerebral do S-07 no V-Docs! A imagem está coberta por ruído RGB. Use os 3 controles deslizantes (Vermelho, Verde e Azul) para zerar os canais de interferência e isolar a camada AZUL — ela mostra exatamente qual área do cérebro estão queimando!',
    hints: [
      'No V-Docs ("TOMOGRAFIA_S07"), observe os 3 sliders de cor ao lado do exame cerebral.',
      'Reduza os sliders Vermelho (R) e Verde (G) para 0% e mantenha o Azul (B) em 100%.',
      'Com apenas a camada azul isolada, leia o nome da estrutura cerebral destacada no centro.',
    ],
    successMessage:
      'HIPOCAMPO... É o centro da consolidação de memórias. Meu Deus, o que o Julian está fazendo?! Volte ao V-Chat — recuperei um canal com mensagens que o administrador apagou, mas o servidor deixou vestígios no HTML!',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'tomografia-s07', recreate: true });
    },
  },
  {
    id: 14,
    act: 2,
    title: 'Mensagens Removidas',
    appHint: 'vchat',
    answers: ['APAGAMENTO'],
    introMessage:
      'Abri o canal "#arquivo-deletado" no V-Chat! Três mensagens minhas foram substituídas por "[Removida pelo Administrador]", mas o V-Chat ainda guarda o texto original no atributo HTML "data-msg" de cada mensagem. Inspecione o DOM (F12 real ou Diagnóstico) e me diga o nome do protocolo!',
    hints: [
      'Abra o painel [ ? F12 / DIAGNÓSTICO ] na barra inferior (aba Inspetor DOM / CSS) com a janela do V-Chat selecionada.',
      'Procure os elementos com a classe "removed-msg" ou "removed-placeholder" que possuem o atributo data-msg.',
      'Leia o atributo data-msg da terceira mensagem removida para encontrar a chave.',
    ],
    successMessage:
      'APAGAMENTO... Ele não queria apenas esconder os arquivos — ele queria apagar o que o Lucas viu! Chegou um anexo fotográfico no V-Mail tirado dentro do setor criogênico, mas a foto está toda estourada de branco!',
    onEnter(engine) {
      engine.wm.launchApp('vchat', { channel: 'removidas', recreate: true });
    },
  },
  {
    id: 15,
    act: 2,
    title: 'Foto da Câmara',
    appHint: 'vmail',
    answers: ['CRIO 02', 'CRIO02'],
    introMessage:
      'Abri o e-mail com a "FOTO_CAMARA_SUBSOLO.raw" no V-Mail! O flash estourou totalmente a imagem em branco. Ajuste os sliders de Exposição e Contraste abaixo da foto até revelar a etiqueta da câmara criogênica!',
    hints: [
      'No V-Mail (pasta Interceptados), abra "ANEXO: FOTO_CAMARA_SUBSOLO.raw".',
      'Diminua bastante a Exposição (para a esquerda) e aumente o Contraste (para a direita).',
      'A etiqueta metálica sobre a porta da câmara criogênica revela uma palavra + dois dígitos.',
    ],
    successMessage:
      'CRIO 02! Então é lá que eles mantêm as outras cobaias em estase! Precisamos neutralizar o sedativo que estão injetando na ventilação da Sala Branca — abri o manual da fórmula química no V-Docs, mas o texto está todo esmagado uma linha em cima da outra!',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'interceptados',
        mailId: 'mail-foto-camara-15',
        recreate: true,
      });
    },
  },
  {
    id: 16,
    act: 2,
    title: 'Fórmula Química',
    appHint: 'vdocs',
    answers: ['SOMNIX'],
    introMessage:
      'Abri "FORMULA_QUIMICA_07.vdoc" no V-Docs! Alguém sabotou o CSS do parágrafo com "line-height: 0.2", deixando as linhas todas sobrepostas. Selecione, copie e cole o texto no bloco de notas logo abaixo (ou altere o line-height no Inspetor) para descobrir o nome do composto sedativo!',
    hints: [
      'Selecione o bloco de texto todo esmagado no documento "FORMULA_QUIMICA_07" (ou clique em "📋 Copiar Parágrafo").',
      'Cole o conteúdo na caixa de texto limpa logo abaixo no V-Docs — ou altere "line-height" para "1.6" no Inspetor F12.',
      'O composto sedativo experimental citado na fórmula tem 6 letras e começa com S.',
    ],
    successMessage:
      'SOMNIX! Consegui desligar a bomba dosadora da Sala Branca! Agora preciso descobrir onde o Dr. Vance escondeu os discos físicos com todas as provas. Encontrei um log estranho das 03:33 no V-Chat — mas o texto inteiro está espelhado!',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'formula-quimica', recreate: true });
    },
  },
  {
    id: 17,
    act: 2,
    title: 'Log das 03:33',
    appHint: 'vchat',
    answers: ['COFRE LESTE', 'COFRELESTE'],
    introMessage:
      'Abri o canal "#log-0333" no V-Chat! A mensagem de alerta foi renderizada espelhada na horizontal com CSS (transform: scaleX(-1)). Leia ao contrário ou remova o transform no Inspetor F12 para descobrir onde o Vance guardou os discos físicos!',
    hints: [
      'Olhe a mensagem verde espelhada no canal "#log-0333" do V-Chat.',
      'Você pode ler de trás para frente, ou abrir [ ? F12 / DIAGNÓSTICO ] -> Inspetor DOM, clicar no elemento ".mirrored-message-box" e alterar "transform" para "none".',
      'O local onde os discos físicos foram trancados tem duas palavras (COFRE ...).',
    ],
    successMessage:
      'COFRE LESTE! Eu sei exatamente onde fica a ala leste. Antes de irmos até lá, puxei a Planilha de Repasses da AEGIS no V-Docs — eles escondem o codinome militar do financiamento em transferências feitas de madrugada!',
    onEnter(engine) {
      engine.wm.launchApp('vchat', { channel: 'log-0333', recreate: true });
    },
  },
  {
    id: 18,
    act: 2,
    title: 'Planilha de Repasses',
    appHint: 'vdocs',
    answers: ['ECLIPSE'],
    introMessage:
      'Abri "PLANILHA_REPASSES_AEGIS.vdoc" no V-Docs! A tabela tem dezenas de repasses normais durante o dia para disfarçar. Use o filtro interativo da planilha para mostrar apenas os pagamentos feitos após 00:00 e descubra o codinome militar!',
    hints: [
      'No documento "PLANILHA_REPASSES_AEGIS" no V-Docs, localize a barra de filtros acima da tabela.',
      'Selecione o filtro "Após 00:00 (Madrugada)" para isolar as transações clandestinas.',
      'O codinome militar destacado em verde nas transações após a meia-noite é a chave.',
    ],
    successMessage:
      'ECLIPSE... A operação militar da AEGIS está financiando o Setor 04! Acabei de baixar um e-mail do próprio Dr. Julian Vance no V-Mail com uma gravação de voz, mas a fita está tocando de trás para frente!',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'planilha-repasses', recreate: true });
    },
  },
  {
    id: 19,
    act: 2,
    title: 'Gravação de Voz',
    appHint: 'vmail',
    answers: ['PROTOCOLO'],
    introMessage:
      'Abri o e-mail "GRAVAÇÃO DE VOZ — DR. JULIAN VANCE" no V-Mail! O áudio foi salvo invertido no buffer. Ouça se quiser, depois clique no botão "⇄ Inverter Fita" para reverter o AudioBuffer e ouvir a palavra ditada por ele!',
    hints: [
      'No V-Mail (pasta Interceptados), abra "GRAVAÇÃO DE VOZ — DR. JULIAN VANCE".',
      'Clique em "⇄ Inverter Fita (Reverter Buffer)" para trocar o sentido da fita de REVERSO para NORMAL.',
      'Reproduza a fita invertida e leia/ouça a palavra ditada no final da frase.',
    ],
    successMessage:
      'PROTOCOLO... Ele acionou o protocolo de extermínio dos registros! Só existe um documento final na pasta do Ato II: a "Ordem de Silêncio" no V-Docs. Ele bloqueou a visualização no monitor — diz que só pode ser lida na impressão!',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'interceptados',
        mailId: 'mail-fita-voz-19',
        recreate: true,
      });
    },
  },
  {
    id: 20,
    act: 2,
    title: 'Ordem de Silêncio',
    appHint: 'vdocs',
    answers: ['VANCE 01', 'VANCE01'],
    introMessage:
      'Último arquivo do Ato II! Abri "ORDEM_DE_SILENCIO.vdoc" no V-Docs. Na tela aparece "Visualização proibida. Apenas impressão." — o conteúdo real só aparece na folha @media print! Pressione Ctrl + P (ou clique no botão de impressão do documento) para revelar a assinatura de comando!',
    hints: [
      'Com "ORDEM_DE_SILENCIO" aberto no V-Docs, pressione Ctrl + P no teclado (ou clique em "🖨 Imprimir Documento (Ctrl + P)").',
      'A folha CSS @media print oculta o aviso de bloqueio e exibe o documento secreto na pré-visualização de impressão.',
      'Leia o código de "ASSINATURA DE COMANDO" no rodapé da versão impressa.',
    ],
    successMessage:
      'VANCE 01!! A assinatura-mestre do Julian destravou o elevador de carga do Cofre Leste! O Lucas está acordando... Vamos levá-lo para o nível de controle. Você completou o Ato II!',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'ordem-silencio', recreate: true });
    },
  },
];

// ============================================================================
// REGISTRO DOS ARQUIVOS, E-MAILS E CANAIS DO ATO II NOS APPS DO VANCEOS
// ============================================================================
export function registerAct2Extensions(engine) {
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
  // V-DOCS: Documentos do Ato II (Fases 11, 13, 16, 18, 20)
  // --------------------------------------------------------------------------
  engine.appExtensions.docItems.push(
    // FASE 11: PRONTUÁRIO S-07 (AMNESIA)
    {
      id: 'prontuario-s07',
      label: 'PRONTUARIO_S07',
      pathName: 'PRONTUARIO_S07',
      render(paper) {
        const contradictions = [
          {
            letter: 'A',
            official: 'Ausência de qualquer lesão ou alteração cortical.',
            real: 'Atrofia sináptica ativa induzida por pulsos de alta voltagem.',
          },
          {
            letter: 'M',
            official: 'Memória de curto e longo prazo 100% preservada.',
            real: 'Memória episódica fragmentada; paciente não recorda a própria família.',
          },
          {
            letter: 'N',
            official: 'Nível de estresse basal dentro da normalidade.',
            real: 'Neurotransmissores em colapso severo (cortisol 420% acima do limite).',
          },
          {
            letter: 'E',
            official: 'Estado desperto e cooperativo sem contenção física.',
            real: 'Eletrochoque de retenção aplicado às 02:50 após tentativa de fuga.',
          },
          {
            letter: 'S',
            official: 'Sedação leve de rotina para exames preventivos.',
            real: 'Supressão severa do córtex temporal via bomba contínua.',
          },
          {
            letter: 'I',
            official: 'Identidade e orientação temporal completamente estáveis.',
            real: 'Incapacidade de reconhecer o próprio nome (Lucas) nos testes das 03:05.',
          },
          {
            letter: 'A',
            official: 'Alta médica prevista para as próximas 48 horas.',
            real: 'Apagamento definitivo agendado pelo Dr. Julian Vance.',
          },
        ];

        const foundSet = new Set();

        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">PRONTUÁRIO CLÍNICO S-07 — LUCAS (SALA BRANCA)</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Comparativo: Laudo Oficial Vance BioTech vs. Exame Real Interceptado
              </div>
            </div>
            <span class="vdoc-doc-stamp">7 CONTRADIÇÕES</span>
          </div>

          <div class="contradiction-tracker">
            <span style="font-size:11px; color:var(--os-text-muted);">INICIAIS DA SEQUELA (<span id="p11-count">0</span>/7):</span>
            <div class="letter-slots" id="p11-slots">
              ${contradictions
                .map((_, i) => `<span class="letter-slot" data-slot="${i}">?</span>`)
                .join('')}
            </div>
          </div>

          <p style="font-size:12px; color:var(--os-text-muted); margin-bottom:10px;">
            Clique em cada linha onde o <strong>Laudo Oficial</strong> contradiz o <strong>Exame Real</strong> para destacar as iniciais:
          </p>

          <div id="p11-rows">
            ${contradictions
              .map(
                (item, i) => `
              <div class="prontuario-row" data-idx="${i}">
                <div>
                  <span class="prontuario-col-label">LAUDO OFICIAL (VANCE)</span>
                  <span class="prontuario-initial">${item.official[0]}</span>${item.official.slice(1)}
                </div>
                <div>
                  <span class="prontuario-col-label" style="color:#f87171;">EXAME REAL (SALA BRANCA)</span>
                  <span class="prontuario-initial">${item.real[0]}</span>${item.real.slice(1)}
                </div>
              </div>`
              )
              .join('')}
          </div>
        `;

        const countEl = paper.querySelector('#p11-count');
        const slots = paper.querySelectorAll('.letter-slot');
        const rows = paper.querySelectorAll('.prontuario-row');

        rows.forEach((row) => {
          row.addEventListener('click', () => {
            const idx = Number(row.dataset.idx);
            if (foundSet.has(idx)) return;
            foundSet.add(idx);
            row.classList.add('found');
            const slot = slots[idx];
            if (slot) {
              slot.textContent = contradictions[idx].letter;
              slot.classList.add('lit');
            }
            countEl.textContent = String(foundSet.size);
            audio.playSineWave(420 + foundSet.size * 65, 110, 0.1);

            if (foundSet.size === contradictions.length) {
              audio.playSuccessChime();
              terminal.reactOnce(
                'l11-all-found',
                'Todas as 7 contradições marcadas! Olha as iniciais iluminadas no topo: A-M-N-E-S-I-A. Envie a chave no terminal!'
              );
            }
          });
        });
      },
    },

    // FASE 13: TOMOGRAFIA CEREBRAL (HIPOCAMPO — Isolar Canal Azul)
    {
      id: 'tomografia-s07',
      label: 'TOMOGRAFIA_S07',
      pathName: 'TOMOGRAFIA_S07',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">TOMOGRAFIA CEREBRAL AXIAL — SUJEITO S-07</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Filtro Espectral RGB // Interferência Multicanal Detectada
              </div>
            </div>
            <span class="vdoc-doc-stamp">CANAL RGB</span>
          </div>

          <div class="imaging-workbench">
            <div class="imaging-canvas-frame">
              <canvas id="mri-rgb-canvas" class="imaging-canvas" width="380" height="270"></canvas>
            </div>
            <div class="slider-panel">
              <div class="slider-group red">
                <div class="slider-head"><span style="color:#f87171;">VERMELHO (R)</span><span id="mri-r-val">100%</span></div>
                <input id="mri-r" type="range" min="0" max="100" value="100" />
              </div>
              <div class="slider-group green">
                <div class="slider-head"><span style="color:#4ade80;">VERDE (G)</span><span id="mri-g-val">100%</span></div>
                <input id="mri-g" type="range" min="0" max="100" value="100" />
              </div>
              <div class="slider-group blue">
                <div class="slider-head"><span style="color:#38bdf8;">AZUL (B)</span><span id="mri-b-val">100%</span></div>
                <input id="mri-b" type="range" min="0" max="100" value="100" />
              </div>
              <button class="app-btn" id="mri-reset-btn" type="button">↺ Restaurar RGB</button>
              <div style="font-size:10px; color:var(--os-text-muted); line-height:1.45;">
                Isole o canal de frequência limpa removendo o ruído das outras cores.
              </div>
            </div>
          </div>
        `;

        const canvas = paper.querySelector('#mri-rgb-canvas');
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;

        // 1. Gera máscara limpa da camada AZUL (cérebro + texto HIPOCAMPO) em um canvas auxiliar
        const blueCanvas = document.createElement('canvas');
        blueCanvas.width = W;
        blueCanvas.height = H;
        const bCtx = blueCanvas.getContext('2d');
        bCtx.fillStyle = '#000000';
        bCtx.fillRect(0, 0, W, H);

        // Silhueta estilizada da tomografia cerebral
        bCtx.strokeStyle = '#60a5fa';
        bCtx.lineWidth = 3;
        bCtx.beginPath();
        bCtx.ellipse(W / 2, H / 2, 138, 108, 0, 0, Math.PI * 2);
        bCtx.stroke();

        bCtx.strokeStyle = '#3b82f6';
        bCtx.lineWidth = 2;
        bCtx.beginPath();
        bCtx.ellipse(W / 2 - 42, H / 2, 62, 82, -0.1, 0, Math.PI * 2);
        bCtx.stroke();
        bCtx.beginPath();
        bCtx.ellipse(W / 2 + 42, H / 2, 62, 82, 0.1, 0, Math.PI * 2);
        bCtx.stroke();

        // Alvo destacado no centro do cérebro
        bCtx.fillStyle = 'rgba(180, 225, 255, 0.28)';
        bCtx.fillRect(58, H / 2 - 30, W - 116, 60);
        bCtx.strokeStyle = '#ffffff';
        bCtx.lineWidth = 2;
        bCtx.strokeRect(58, H / 2 - 30, W - 116, 60);

        bCtx.fillStyle = '#ffffff';
        bCtx.font = 'bold 11px "JetBrains Mono", monospace';
        bCtx.textAlign = 'center';
        bCtx.fillText('ÁREA AFETADA — LESÃO ATIVA:', W / 2, H / 2 - 11);

        bCtx.font = 'bold 30px "JetBrains Mono", monospace';
        bCtx.fillText('HIPOCAMPO', W / 2, H / 2 + 20);

        const blueMaskData = bCtx.getImageData(0, 0, W, H).data;

        // 2. Pré-calcula imagem base RGB com ruído denso nos canais R e G e sinal limpo no canal B
        const basePixels = new Uint8ClampedArray(W * H * 4);
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;
            const waveR = Math.sin(x * 0.17 + y * 0.09) * 90 + Math.random() * 165;
            const waveG = Math.cos(x * 0.11 - y * 0.21) * 95 + Math.random() * 160;
            const decoyGrid = (x % 9 < 2 || y % 9 < 2) ? 75 : 0;

            basePixels[idx] = Math.min(255, Math.max(25, Math.floor(waveR + decoyGrid))); // Red noise
            basePixels[idx + 1] = Math.min(255, Math.max(20, Math.floor(waveG + decoyGrid))); // Green noise
            // Blue channel = sinal real da tomografia + leve grão de fundo
            const blueSignal = blueMaskData[idx + 2];
            basePixels[idx + 2] = Math.min(255, blueSignal > 10 ? blueSignal : Math.floor(Math.random() * 24));
            basePixels[idx + 3] = 255;
          }
        }

        const rSlider = paper.querySelector('#mri-r');
        const gSlider = paper.querySelector('#mri-g');
        const bSlider = paper.querySelector('#mri-b');
        const rVal = paper.querySelector('#mri-r-val');
        const gVal = paper.querySelector('#mri-g-val');
        const bVal = paper.querySelector('#mri-b-val');

        const outImg = ctx.createImageData(W, H);
        const renderRGB = () => {
          const rScale = Number(rSlider.value) / 100;
          const gScale = Number(gSlider.value) / 100;
          const bScale = Number(bSlider.value) / 100;

          rVal.textContent = `${rSlider.value}%`;
          gVal.textContent = `${gSlider.value}%`;
          bVal.textContent = `${bSlider.value}%`;

          const out = outImg.data;
          for (let i = 0; i < basePixels.length; i += 4) {
            out[i] = Math.floor(basePixels[i] * rScale);
            out[i + 1] = Math.floor(basePixels[i + 1] * gScale);
            out[i + 2] = Math.floor(basePixels[i + 2] * bScale);
            out[i + 3] = 255;
          }
          ctx.putImageData(outImg, 0, 0);

          if (rScale <= 0.12 && gScale <= 0.12 && bScale >= 0.7) {
            terminal.reactOnce(
              'l13-blue-isolated',
              'Isso!! A camada azul ficou cristalina! Olha o nome da região cerebral lesionada ali no meio!'
            );
          }
        };

        [rSlider, gSlider, bSlider].forEach((sl) => sl.addEventListener('input', renderRGB));
        paper.querySelector('#mri-reset-btn')?.addEventListener('click', () => {
          rSlider.value = '100';
          gSlider.value = '100';
          bSlider.value = '100';
          renderRGB();
        });

        renderRGB();
      },
    },

    // FASE 16: FÓRMULA QUÍMICA (line-height: 0.2 -> SOMNIX)
    {
      id: 'formula-quimica',
      label: 'FORMULA_QUIMICA',
      pathName: 'FORMULA_QUIMICA_07',
      render(paper) {
        const formulaText = `MANUAL FARMACOLÓGICO RESTRITO — SETOR 04 (SALA BRANCA)\nComposto sedativo experimental de supressão REM e bloqueio sináptico: SOMNIX (C18H21NO4).\nAdministração contínua via nebulização aérea na concentração de 12mg/L.\nAntídoto: Corte imediato da válvula 04 + oxigenação acima de 40%.`;

        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">MANUAL TÉCNICO — FÓRMULA SEDATIVA #07</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Erro de renderização tipográfica detectado (line-height: 0.2)
              </div>
            </div>
            <span class="vdoc-doc-stamp">CORROMPIDO</span>
          </div>

          <p style="font-size:12px; color:var(--os-text-muted);">
            O parágrafo abaixo está com as linhas comprimidas uma sobre a outra. Selecione e copie o texto (ou cole no bloco de notas abaixo) para lê-lo limpo:
          </p>

          <div id="crushed-formula-paragraph" class="crushed-formula-box" style="line-height: 0.2; white-space: pre-line;">${formulaText}</div>

          <div style="display:flex; gap:8px; align-items:center; margin-bottom:8px;">
            <button class="app-btn phosphor" id="copy-formula-btn" type="button">📋 Copiar Parágrafo Sobreposto</button>
            <span id="copy-formula-status" style="font-family:var(--font-mono); font-size:11px; color:#4ade80;"></span>
          </div>

          <label for="formula-paste-notes" style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
            Bloco de Notas Limpo (Cole aqui com Ctrl+V):
          </label>
          <textarea id="formula-paste-notes" class="formula-paste-area" placeholder="Cole o parágrafo copiado aqui para ler as linhas separadas..."></textarea>
        `;

        const copyBtn = paper.querySelector('#copy-formula-btn');
        const statusEl = paper.querySelector('#copy-formula-status');
        const pasteBox = paper.querySelector('#formula-paste-notes');

        copyBtn?.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(formulaText);
            statusEl.textContent = '✓ Copiado! Agora cole no bloco abaixo (Ctrl+V).';
            audio.playKeyClick(180);
            pasteBox?.focus();
          } catch {
            pasteBox.value = formulaText;
            statusEl.textContent = '✓ Transferido para o bloco de notas abaixo.';
          }
        });

        pasteBox?.addEventListener('paste', () => {
          setTimeout(() => {
            if (pasteBox.value.toUpperCase().includes('SOMNIX')) {
              audio.playSuccessChime();
              terminal.reactOnce(
                'l16-pasted',
                'Aí está! Sem o line-height esmagado dá pra ler perfeitamente o nome do sedativo: SOMNIX!'
              );
            }
          }, 50);
        });
      },
    },

    // FASE 18: PLANILHA DE REPASSES AEGIS (Filtro > 00:00 -> ECLIPSE)
    {
      id: 'planilha-repasses',
      label: 'PLANILHA_AEGIS',
      pathName: 'PLANILHA_REPASSES_AEGIS',
      render(paper) {
        const rows = [
          { date: '15/04', time: '09:12', origin: 'Vance Corporate', amount: '$42,000', codename: 'MANUTENCAO-LAB', clandestine: false },
          { date: '15/04', time: '14:35', origin: 'BioSupply SA', amount: '$18,500', codename: 'REAGENTES-04', clandestine: false },
          { date: '16/04', time: '00:18', origin: 'AEGIS Black Budget', amount: '$640,000', codename: 'ECLIPSE', clandestine: true },
          { date: '16/04', time: '11:04', origin: 'Vance Corporate', amount: '$29,200', codename: 'CRIOGENIA-BASE', clandestine: false },
          { date: '17/04', time: '16:50', origin: 'MedTech Logistics', amount: '$12,900', codename: 'INSUMOS-S04', clandestine: false },
          { date: '18/04', time: '01:44', origin: 'AEGIS Defesa Div. 9', amount: '$1,250,000', codename: 'ECLIPSE', clandestine: true },
          { date: '18/04', time: '19:20', origin: 'Vance Corporate', amount: '$55,000', codename: 'SEGURANCA-EXT', clandestine: false },
          { date: '19/04', time: '03:33', origin: 'AEGIS Comando Central', amount: '$890,000', codename: 'ECLIPSE', clandestine: true },
        ];

        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">PLANILHA DE REPASSES FINANCEIROS — AEGIS / VANCE</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Auditoria Bancária Subterrânea // Exercício Abril
              </div>
            </div>
            <span class="vdoc-doc-stamp">FINANCEIRO</span>
          </div>

          <div class="finance-filter-bar">
            <span>FILTRAR POR HORÁRIO DO REPASSE:</span>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button class="app-btn primary" data-fin-filter="all" type="button">Todos (8)</button>
              <button class="app-btn" data-fin-filter="day" type="button">Diurno (06:00–23:59)</button>
              <button class="app-btn phosphor" data-fin-filter="midnight" type="button">🌙 Após 00:00 (00:00–05:59)</button>
            </div>
          </div>

          <table class="audit-table">
            <thead>
              <tr>
                <th>DATA</th>
                <th>HORÁRIO</th>
                <th>ORIGEM</th>
                <th>VALOR</th>
                <th>CODINOME</th>
              </tr>
            </thead>
            <tbody id="finance-tbody"></tbody>
          </table>
        `;

        const tbody = paper.querySelector('#finance-tbody');
        const filterBtns = paper.querySelectorAll('[data-fin-filter]');

        const renderRows = (mode) => {
          const filtered = rows.filter((r) => {
            const hour = Number(r.time.split(':')[0]);
            if (mode === 'midnight') return hour >= 0 && hour < 6;
            if (mode === 'day') return hour >= 6;
            return true;
          });

          tbody.innerHTML = filtered
            .map((r) => {
              const highlight = mode === 'midnight' && r.clandestine;
              return `
                <tr class="${highlight ? 'finance-row-clandestine' : ''}">
                  <td>${r.date}</td>
                  <td><strong>${r.time}</strong></td>
                  <td>${r.origin}</td>
                  <td>${r.amount}</td>
                  <td>${
                    highlight
                      ? `<span class="finance-codename-badge">★ ${r.codename}</span>`
                      : r.clandestine
                      ? `<span style="color:var(--os-text-dim);">[OCULTO — FILTRE APÓS 00:00]</span>`
                      : r.codename
                  }</td>
                </tr>
              `;
            })
            .join('');

          if (mode === 'midnight') {
            audio.playSuccessChime();
            terminal.reactOnce(
              'l18-midnight',
              'Olha os valores milionários da AEGIS depois da meia-noite! O codinome militar apareceu destacado: ECLIPSE!'
            );
          }
        };

        filterBtns.forEach((btn) => {
          btn.addEventListener('click', () => {
            audio.playKeyClick(120);
            filterBtns.forEach((b) => b.classList.remove('primary'));
            btn.classList.add('primary');
            renderRows(btn.dataset.finFilter);
          });
        });

        renderRows('all');
      },
    },

    // FASE 20: ORDEM DE SILÊNCIO (@media print -> VANCE 01)
    {
      id: 'ordem-silencio',
      label: 'ORDEM_DE_SILENCIO',
      pathName: 'ORDEM_DE_SILENCIO',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">ORDEM DE SILÊNCIO #001 — DIRETIVA FINAL</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Proteção de Tela Ativa // Modo Somente Impressão (@media print)
              </div>
            </div>
            <span class="vdoc-doc-stamp">RESTRITO</span>
          </div>

          <div class="print-blocker-screen" id="ordem-screen-blocker">
            <div class="print-blocker-icon">⛔</div>
            <div class="print-blocker-title">Visualização proibida. Apenas impressão.</div>
            <p style="font-size:12px; color:var(--os-text-muted); margin-bottom:16px; line-height:1.6;">
              Este documento corporativo está bloqueado para leitura direta no monitor pelo protocolo <code>@media screen</code>.<br/>
              Acione <strong>Ctrl + P</strong> ou clique abaixo para visualizar a folha de impressão (<code>@media print</code>).
            </p>
            <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
              <button class="app-btn primary" id="btn-trigger-print" type="button">🖨 Imprimir Documento (Ctrl + P)</button>
              <button class="app-btn phosphor" id="btn-sim-print-preview" type="button">👁 Simular Folha @media print</button>
            </div>
            <div id="print-sim-slot"></div>
          </div>

          <!-- Folha secreta real ativada automaticamente por @media print (Ctrl + P) -->
          <article class="print-only-secret" id="ordem-print-secret">
            <h2 style="font-size:18px; border-bottom:2px solid #000; padding-bottom:8px; margin-bottom:14px;">
              VANCE BIOTECH — ORDEM DE SILÊNCIO #001 (CÓPIA IMPRESSA)
            </h2>
            <p style="margin-bottom:12px;">
              Fica autorizado o selamento total do Setor Subterrâneo 04 e a eliminação de quaisquer registros físicos ou digitais do Projeto Sinapse / Operação Eclipse.
            </p>
            <p style="margin-bottom:18px;">
              A pesquisadora Dra. Amanda Salles e a Cobaia #07 (Lucas) não devem deixar o subsolo sob nenhuma hipótese.
            </p>
            <div style="border:2px solid #000; padding:12px; font-weight:700; font-size:15px;">
              ASSINATURA DE COMANDO AUTORIZADA: VANCE 01
            </div>
          </article>
        `;

        const showInlinePrintPreview = () => {
          const slot = paper.querySelector('#print-sim-slot');
          if (!slot) return;
          slot.innerHTML = `
            <div class="print-preview-modal">
              <div style="font-size:10px; color:#15803d; font-weight:700; margin-bottom:6px;">
                [PRÉ-VISUALIZAÇÃO @media print ATIVA]
              </div>
              <div style="font-size:13px; font-weight:700; border-bottom:1px solid #000; padding-bottom:5px; margin-bottom:8px;">
                VANCE BIOTECH — ORDEM DE SILÊNCIO #001
              </div>
              <p style="font-size:11.5px; line-height:1.55; margin-bottom:10px;">
                Fica autorizado o selamento total do Setor Subterrâneo 04 e a eliminação dos registros do Projeto Sinapse / Operação Eclipse.
              </p>
              <div style="border:1.5px solid #000; padding:8px; font-weight:700; font-size:13px;">
                ASSINATURA DE COMANDO AUTORIZADA: VANCE 01
              </div>
            </div>
          `;
          terminal.reactOnce(
            'l20-printed',
            'Funcionou!! A folha @media print revelou a assinatura de comando: VANCE 01! Envie essa chave para abrirmos o elevador do Cofre Leste!'
          );
        };

        paper.querySelector('#btn-trigger-print')?.addEventListener('click', () => {
          audio.playKeyClick(140);
          showInlinePrintPreview();
          window.print();
        });

        paper.querySelector('#btn-sim-print-preview')?.addEventListener('click', () => {
          audio.playSuccessChime();
          showInlinePrintPreview();
        });

        // Listener global limpo automaticamente via engine.cleanup()
        engine.addLevelListener(window, 'beforeprint', () => {
          showInlinePrintPreview();
        });
      },
    }
  );

  // --------------------------------------------------------------------------
  // V-MAIL: Pasta "Interceptados" (Fases 12, 15, 19)
  // --------------------------------------------------------------------------
  engine.appExtensions.mailFolders.push({
    id: 'interceptados',
    label: 'Interceptados',
    badgeClass: 'alert',
    mails: [
      // FASE 12: Base64 Q09CQUlBIDA3 -> COBAIA 07
      {
        id: 'mail-base64-12',
        sender: 'Dr. Julian Vance <j.vance@vancebiotech.corp>',
        subject: 'INTERCEPTADO // Diretoria AEGIS — Sujeito Prioritário',
        date: '19/04 02:55',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">INTERCEPTADO // Diretoria AEGIS — Sujeito Prioritário</div>
              <div class="vmail-headers">
                <span>De: Dr. Julian Vance &lt;j.vance@vancebiotech.corp&gt;</span>
                <span>Para: Conselho Diretor AEGIS &lt;board@aegis-sec.mil&gt;</span>
                <span>Data: 19/04 02:55</span>
              </div>
            </div>
            <div class="vmail-body">Senhores,

A transferência para a Sala Branca foi concluída antes da invasão da Dra. Amanda. Para evitar vazamento nos logs em texto plano, o identificador do sujeito prioritário foi codificado em Base64 abaixo:</div>

            <div class="base64-block">
              <code id="base64-secret-str">Q09CQUlBIDA3</code>
              <button class="app-btn primary" id="btn-copy-b64" type="button">📋 Copiar Base64</button>
            </div>

            <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted); margin-top:4px;">
              Dica técnica: Execute <code>atob("Q09CQUlBIDA3")</code> no Console do navegador (F12) ou no Console embutido do painel <strong>[ ? F12 / DIAGNÓSTICO ]</strong>.
            </div>
          `;

          readerEl.querySelector('#btn-copy-b64')?.addEventListener('click', async () => {
            audio.playKeyClick(160);
            try {
              await navigator.clipboard.writeText('Q09CQUlBIDA3');
            } catch {}
            diagnostics.log('Base64 copiado. Experimente digitar: atob("Q09CQUlBIDA3")', 'info');
          });
        },
      },

      // FASE 15: Foto Estourada da Câmara Criogênica (Exposição + Contraste -> CRIO 02)
      {
        id: 'mail-foto-camara-15',
        sender: 'Sensor Câmera Subsolo <cam02@vancebiotech.corp>',
        subject: 'ANEXO: FOTO_CAMARA_SUBSOLO.raw (Exposição Estourada)',
        date: '19/04 03:04',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">ANEXO: FOTO_CAMARA_SUBSOLO.raw</div>
              <div class="vmail-headers">
                <span>De: Câmera Automática — Ala Criogênica</span>
                <span>Status do Sensor: Superexposição severa detectada (+2.8 EV)</span>
              </div>
            </div>

            <div class="imaging-workbench">
              <div class="imaging-canvas-frame" style="background:#ffffff;">
                <canvas id="crio-photo-canvas" class="imaging-canvas" width="340" height="230"></canvas>
              </div>
              <div class="slider-panel">
                <div class="slider-group">
                  <div class="slider-head"><span>EXPOSIÇÃO</span><span id="crio-exp-val">+100%</span></div>
                  <input id="crio-exp" type="range" min="-100" max="100" value="96" />
                </div>
                <div class="slider-group">
                  <div class="slider-head"><span>CONTRASTE</span><span id="crio-con-val">15%</span></div>
                  <input id="crio-con" type="range" min="10" max="300" value="15" />
                </div>
                <div style="font-size:10px; color:var(--os-text-muted); line-height:1.45;">
                  Reduza a exposição e aumente o contraste para recuperar a etiqueta gravada na câmara.
                </div>
              </div>
            </div>
          `;

          const canvas = readerEl.querySelector('#crio-photo-canvas');
          const ctx = canvas.getContext('2d');
          const W = canvas.width;
          const H = canvas.height;

          // Desenha cena real da câmara criogênica em offscreen
          const scene = document.createElement('canvas');
          scene.width = W;
          scene.height = H;
          const sCtx = scene.getContext('2d');

          sCtx.fillStyle = '#0c131c';
          sCtx.fillRect(0, 0, W, H);

          // Estrutura metálica da câmara
          sCtx.fillStyle = '#182433';
          sCtx.fillRect(28, 18, W - 56, H - 36);
          sCtx.strokeStyle = '#475569';
          sCtx.lineWidth = 3;
          sCtx.strokeRect(28, 18, W - 56, H - 36);

          // Visor de vidro congelado
          sCtx.fillStyle = '#1e3a5f';
          sCtx.fillRect(62, 42, W - 124, 72);
          sCtx.strokeStyle = '#93c5fd';
          sCtx.lineWidth = 2;
          sCtx.strokeRect(62, 42, W - 124, 72);

          // Placa metálica com etiqueta CRIO 02
          sCtx.fillStyle = '#0f172a';
          sCtx.fillRect(72, 130, W - 144, 62);
          sCtx.strokeStyle = '#38bdf8';
          sCtx.lineWidth = 2;
          sCtx.strokeRect(72, 130, W - 144, 62);

          sCtx.fillStyle = '#94a3b8';
          sCtx.font = 'bold 10px "JetBrains Mono", monospace';
          sCtx.textAlign = 'center';
          sCtx.fillText('UNIDADE DE ESTASE CRIOGÊNICA', W / 2, 148);

          sCtx.fillStyle = '#e0f2fe';
          sCtx.font = 'bold 30px "JetBrains Mono", monospace';
          sCtx.fillText('CRIO 02', W / 2, 181);

          const rawData = sCtx.getImageData(0, 0, W, H).data;
          const outImg = ctx.createImageData(W, H);

          const expSlider = readerEl.querySelector('#crio-exp');
          const conSlider = readerEl.querySelector('#crio-con');
          const expVal = readerEl.querySelector('#crio-exp-val');
          const conVal = readerEl.querySelector('#crio-con-val');

          const renderPhoto = () => {
            const exp = Number(expSlider.value); // -100..100 (96 = estourado branco)
            const con = Number(conSlider.value) / 100; // 0.1..3.0

            expVal.textContent = `${exp >= 0 ? '+' : ''}${exp}%`;
            conVal.textContent = `${conSlider.value}%`;

            // Offset de brilho de superexposição
            const brightShift = exp * 2.55;
            const out = outImg.data;

            for (let i = 0; i < rawData.length; i += 4) {
              for (let c = 0; c < 3; c++) {
                let v = rawData[i + c] + brightShift;
                v = (v - 128) * con + 128;
                out[i + c] = Math.max(0, Math.min(255, Math.round(v)));
              }
              out[i + 3] = 255;
            }
            ctx.putImageData(outImg, 0, 0);

            if (exp <= 18 && con >= 0.9) {
              terminal.reactOnce(
                'l15-crio-revealed',
                'A foto apareceu!! É a etiqueta da unidade de estase: CRIO 02!'
              );
            }
          };

          expSlider.addEventListener('input', renderPhoto);
          conSlider.addEventListener('input', renderPhoto);
          renderPhoto();
        },
      },

      // FASE 19: Gravação de Voz Invertida (AudioBuffer.reverse() -> PROTOCOLO)
      {
        id: 'mail-fita-voz-19',
        sender: 'Dr. Julian Vance <j.vance@vancebiotech.corp>',
        subject: 'GRAVAÇÃO DE VOZ — DR. JULIAN VANCE (Fita Magnética)',
        date: '19/04 03:27',
        render(readerEl, { registerCleanup }) {
          let isReversed = true;
          let activeTape = null;
          let waveRaf = null;

          const stopTape = () => {
            if (activeTape) {
              activeTape.stop();
              activeTape = null;
            }
            if (waveRaf) {
              cancelAnimationFrame(waveRaf);
              waveRaf = null;
            }
          };
          registerCleanup(stopTape);

          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">GRAVAÇÃO DE VOZ — DR. JULIAN VANCE</div>
              <div class="vmail-headers">
                <span>De: Gravador Pessoal — Sala de Controle</span>
                <span>Arquivo: VANCE_MEMO_0327.tape (Codificação: Buffer Reverso)</span>
              </div>
            </div>

            <div class="vmail-body">Gravação anexada pelo Dr. Julian Vance minutos antes do selamento total. O sinal foi gravado com a fita invertida.</div>

            <div class="tape-deck-card">
              <div class="tape-deck-header">
                <span>📼 DECK MAGNÉTICO — WEB AUDIO BUFFER</span>
                <span id="tape-dir-pill" class="tape-direction-pill rev">◄◄ FITA INVERTIDA (REVERSO)</span>
              </div>

              <canvas id="tape-wave-canvas" class="tape-waveform-canvas" width="420" height="76"></canvas>

              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                <button class="app-btn primary" id="tape-play-btn" type="button">▶ Reproduzir Fita</button>
                <button class="app-btn phosphor" id="tape-invert-btn" type="button">⇄ Inverter Fita</button>
              </div>

              <div class="tape-transcript-box" id="tape-transcript">
                Pronto para reprodução. (Modo atual: áudio de trás para frente)
              </div>
            </div>
          `;

          const dirPill = readerEl.querySelector('#tape-dir-pill');
          const playBtn = readerEl.querySelector('#tape-play-btn');
          const invertBtn = readerEl.querySelector('#tape-invert-btn');
          const transcriptEl = readerEl.querySelector('#tape-transcript');
          const waveCanvas = readerEl.querySelector('#tape-wave-canvas');
          const wCtx = waveCanvas.getContext('2d');

          const drawWaveform = (progress = 0) => {
            const W = waveCanvas.width;
            const H = waveCanvas.height;
            wCtx.fillStyle = '#03060a';
            wCtx.fillRect(0, 0, W, H);

            // Desenha 4 envelopes silábicos (invertidos ou normais)
            const bars = 68;
            for (let i = 0; i < bars; i++) {
              const norm = i / bars;
              const lookup = isReversed ? 1 - norm : norm;
              const amp =
                Math.sin(lookup * Math.PI * 4) * Math.sin(lookup * Math.PI * 4) * 0.72 +
                (Math.sin(i * 3.1) * 0.12 + 0.14);
              const barH = Math.max(4, amp * (H - 18));
              const x = i * (W / bars);
              const played = isReversed ? norm >= 1 - progress : norm <= progress;

              wCtx.fillStyle = played
                ? isReversed
                  ? '#f59e0b'
                  : '#22c55e'
                : '#1e293b';
              wCtx.fillRect(x + 1, (H - barH) / 2, W / bars - 2, barH);
            }
          };

          drawWaveform(0);

          const startPlayback = () => {
            stopTape();
            playBtn.textContent = '■ Parar Fita';

            if (isReversed) {
              transcriptEl.style.color = '#fbbf24';
              transcriptEl.textContent =
                '◄◄ [AUDIO REVERSO]: "...OLOCOTORP ...o raicini .ecnaV nailuJ .rD..." (Incompreensível — tente inverter a fita!)';
            } else {
              transcriptEl.style.color = '#4ade80';
              transcriptEl.textContent =
                '►► [FITA INVERTIDA — ÁUDIO NORMAL]: "Dr. Julian Vance. Selar o Setor 04 imediatamente. Iniciar o... PROTOCOLO."';
              terminal.reactOnce(
                'l19-reversed',
                'Agora sim deu pra ouvir claramente!! A palavra ditada pelo Julian no final da fita é: PROTOCOLO!'
              );
            }

            const startPerf = performance.now();
            activeTape = audio.createReversibleTapeAudio(isReversed, () => {
              stopTape();
              if (document.body.contains(playBtn)) {
                playBtn.textContent = '▶ Reproduzir Fita';
                drawWaveform(1);
              }
            });

            if (!activeTape) return;
            const dur = activeTape.durationSec;

            const anim = () => {
              if (!activeTape || !document.body.contains(waveCanvas)) return;
              const p = Math.min(1, (performance.now() - startPerf) / (dur * 1000));
              drawWaveform(p);
              if (p < 1) waveRaf = requestAnimationFrame(anim);
            };
            waveRaf = requestAnimationFrame(anim);
          };

          playBtn?.addEventListener('click', () => {
            if (activeTape) {
              stopTape();
              playBtn.textContent = '▶ Reproduzir Fita';
              return;
            }
            startPlayback();
          });

          invertBtn?.addEventListener('click', () => {
            stopTape();
            isReversed = !isReversed;
            audio.playKeyClick(isReversed ? -120 : 180);
            dirPill.textContent = isReversed
              ? '◄◄ FITA INVERTIDA (REVERSO)'
              : '►► FITA REVERTIDA (NORMAL)';
            dirPill.className = `tape-direction-pill ${isReversed ? 'rev' : 'fwd'}`;
            startPlayback();
          });
        },
      },
    ],
  });

  // --------------------------------------------------------------------------
  // V-CHAT: Canais do Ato II (Fases 14 e 17)
  // --------------------------------------------------------------------------
  engine.appExtensions.chatChannels.push(
    // FASE 14: Mensagens Removidas com atributo real data-msg -> APAGAMENTO
    {
      id: 'removidas',
      label: '# arquivo-deletado',
      badge: 'DEL',
      badgeClass: 'alert',
      title: '# arquivo-deletado — Log Censurado (S-07)',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Sistema de Moderação</span><span class="chat-time">03:01</span></div>
            <div class="chat-text">3 mensagens violaram a Diretiva de Confidencialidade e foram ocultadas visualmente pelo Administrador.</div>
          </div>

          <div class="chat-msg removed-msg" id="deleted-msg-1" data-msg="Amanda: Tiago, eu vi os exames do Lucas na Sala Branca. Não é terapia.">
            <div class="chat-msg-head"><span class="chat-author" style="color:#f87171;">Dra. Amanda Salles</span><span class="chat-time">03:02</span></div>
            <div class="removed-placeholder" data-msg="Amanda: Tiago, eu vi os exames do Lucas na Sala Branca. Não é terapia.">[Removida pelo Administrador]</div>
          </div>

          <div class="chat-msg removed-msg" id="deleted-msg-2" data-msg="Tiago: O que exatamente o Dr. Julian está fazendo com a memória da Cobaia 07?">
            <div class="chat-msg-head"><span class="chat-author" style="color:#f87171;">Tiago Mendes</span><span class="chat-time">03:03</span></div>
            <div class="removed-placeholder" data-msg="Tiago: O que exatamente o Dr. Julian está fazendo com a memória da Cobaia 07?">[Removida pelo Administrador]</div>
          </div>

          <div class="chat-msg removed-msg" id="deleted-msg-3" data-msg="Amanda: É um procedimento de APAGAMENTO neural total. Chave do protocolo: APAGAMENTO">
            <div class="chat-msg-head"><span class="chat-author" style="color:#f87171;">Dra. Amanda Salles</span><span class="chat-time">03:04</span></div>
            <div class="removed-placeholder" data-msg="Amanda: É um procedimento de APAGAMENTO neural total. Chave do protocolo: APAGAMENTO">[Removida pelo Administrador]</div>
          </div>

          <div style="margin-top:6px;">
            <button class="app-btn" id="vchat-inspect-del" type="button">🛠 Inspecionar Atributos DOM (F12)</button>
          </div>
        `;

        box.querySelector('#vchat-inspect-del')?.addEventListener('click', () => {
          diagnostics.toggle(true);
        });
      },
    },

    // FASE 17: Log das 03:33 com transform: scaleX(-1) -> COFRE LESTE
    {
      id: 'log-0333',
      label: '# log-0333',
      badge: '03:33',
      title: '# log-0333 — Transmissão Espelhada',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Daemon de Backup S-04</span><span class="chat-time">03:33</span></div>
            <div class="chat-text">Pacote de saída corrompido durante inversão de matriz gráfica (<code>transform: scaleX(-1)</code>):</div>
            <div id="mirrored-log-0333" class="mirrored-message-box" style="transform: scaleX(-1);">
              DISCOS FÍSICOS DO PROJETO SINAPSE TRANCADOS POR VANCE NO: COFRE LESTE
            </div>
          </div>
          <div style="margin-top:4px; font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
            Dica: Você pode ler no espelho ou abrir o Inspetor F12 e trocar <code>transform: scaleX(-1)</code> por <code>none</code>.
          </div>
        `;
      },
    }
  );

  // --------------------------------------------------------------------------
  // EXPLORADOR: Atalhos dos Arquivos do Ato II
  // --------------------------------------------------------------------------
  engine.appExtensions.explorerItems.push(
    { name: 'PRONTUARIO_S07.vdoc', icon: '🩺', meta: 'Ato II · Fase 11', open: () => wm.launchApp('vdocs', { docId: 'prontuario-s07', recreate: true }) },
    { name: 'BASE64_AEGIS.msg', icon: '🔐', meta: 'Ato II · Fase 12', open: () => wm.launchApp('vmail', { folder: 'interceptados', mailId: 'mail-base64-12', recreate: true }) },
    { name: 'TOMOGRAFIA_S07.vdoc', icon: '🧠', meta: 'Ato II · Fase 13', open: () => wm.launchApp('vdocs', { docId: 'tomografia-s07', recreate: true }) },
    { name: 'CHAT_DELETADO.log', icon: '🗑', meta: 'Ato II · Fase 14', open: () => wm.launchApp('vchat', { channel: 'removidas', recreate: true }) },
    { name: 'FOTO_CAMARA.raw', icon: '📷', meta: 'Ato II · Fase 15', open: () => wm.launchApp('vmail', { folder: 'interceptados', mailId: 'mail-foto-camara-15', recreate: true }) },
    { name: 'FORMULA_07.vdoc', icon: '⚗', meta: 'Ato II · Fase 16', open: () => wm.launchApp('vdocs', { docId: 'formula-quimica', recreate: true }) },
    { name: 'LOG_0333.chat', icon: '🪞', meta: 'Ato II · Fase 17', open: () => wm.launchApp('vchat', { channel: 'log-0333', recreate: true }) },
    { name: 'REPASSES_AEGIS.vdoc', icon: '💰', meta: 'Ato II · Fase 18', open: () => wm.launchApp('vdocs', { docId: 'planilha-repasses', recreate: true }) },
    { name: 'FITA_VANCE.tape', icon: '📼', meta: 'Ato II · Fase 19', open: () => wm.launchApp('vmail', { folder: 'interceptados', mailId: 'mail-fita-voz-19', recreate: true }) },
    { name: 'ORDEM_SILENCIO.vdoc', icon: '🖨', meta: 'Ato II · Fase 20', open: () => wm.launchApp('vdocs', { docId: 'ordem-silencio', recreate: true }) }
  );
}

