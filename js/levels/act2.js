/**
 * PROTOCOLO AMANDA — Ato II: "Coletando as Provas do Backup" (Fases 11–20)
 * REGRA NARRATIVA: Amanda NUNCA dá dicas técnicas de navegador (F12, Console, CSS, HTML, Base64).
 * Todas as pistas mecânicas vivem organicamente nos e-mails (V-Mail), chats (V-Chat),
 * documentos (V-Docs) e logs (chat_daemon.log, print_spooler.log) do VanceOS.
 */

import { audio } from '../audio.js';

// ============================================================================
// DEFINIÇÃO DAS 10 FASES DO ATO II (Apenas Lore e Reações Humanas da Amanda)
// ============================================================================
export const ACT2_LEVELS = [
  {
    id: 11,
    act: 2,
    title: 'Prontuário S-07',
    appHint: 'vdocs',
    answers: ['AMNESIA', 'AMNÉSIA'],
    introMessage:
      'Consegui acessar os arquivos clínicos da Sala Branca... O Lucas está sedado, mas vivo. Preciso registrar no backup a sequela neurológica real que o exame dele acusou. Veja se a equipe de Neurologia mandou algo no V-Mail sobre o Prontuario_S07.doc.',
    hints: [
      'Confira o e-mail da equipe de Neurologia na pasta "Backup S-04" do V-Mail.',
      'A médica comparou os dois laudos em Prontuario_S07.doc no V-Docs e marcou 7 contradições entre eles.',
      'Clique nas 7 linhas contraditórias dentro de Prontuario_S07.doc para formar as iniciais da sequela.',
    ],
    successMessage:
      'AMNÉSIA... Eles estão apagando a memória dele em camadas! Prova arquivada no backup. Espera — acabei de interceptar um e-mail da diretoria (Diretoria_AEGIS.eml) no V-Mail, mas o assunto veio completamente embaralhado.',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'prontuario-s07', recreate: true });
    },
  },
  {
    id: 12,
    act: 2,
    title: 'Assunto Codificado',
    appHint: 'vmail',
    answers: ['COBAIA 07', 'COBAIA07'],
    introMessage:
      'O e-mail Diretoria_AEGIS.eml chegou no V-Mail com o assunto "Q09CQUlBIDA3". Preciso do assunto real decifrado para indexar a comunicação da diretoria no backup. Acho que deixei um guia de criptografia da rede no V-Docs.',
    hints: [
      'Abra o arquivo Guia_Cripto.txt no V-Docs para saber como o gateway externo codifica os assuntos.',
      'Veja o assunto de Diretoria_AEGIS.eml no V-Mail: "Q09CQUlBIDA3".',
      'Siga a instrução descrita no Guia_Cripto.txt para revelar a identificação do sujeito.',
    ],
    successMessage:
      'COBAIA 07... É assim que o Julian chama o Lucas nos relatórios para a diretoria. Mais uma prova salva! Agora preciso saber exatamente qual região cerebral foi atingida na Ressonancia_S07.img, mas o exame no V-Docs está todo poluído.',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'backup-s04',
        mailId: 'mail-diretoria-aegis-12',
        recreate: true,
      });
    },
  },
  {
    id: 13,
    act: 2,
    title: 'Ressonância S-07',
    appHint: 'vdocs',
    answers: ['HIPOCAMPO'],
    introMessage:
      'Abri a Ressonancia_S07.img no V-Docs, mas a imagem do exame do Lucas está coberta de ruído colorido e não consigo ler qual região cerebral foi atingida. Veja se alguém do laboratório comentou sobre esse visualizador no V-Chat.',
    hints: [
      'Dê uma olhada no canal #lab-neuro no V-Chat — o pessoal de neuroimagem costuma falar sobre os ruídos desse aparelho.',
      'Siga a orientação do pesquisador no #lab-neuro nos controles da Ressonancia_S07.img.',
      'Quando o mapeamento ficar limpo, leia o nome da região cerebral destacada no centro.',
    ],
    successMessage:
      'HIPOCAMPO... É o centro da consolidação de memórias. Isso é monstruoso. Prova adicionada ao backup! Agora preciso recuperar o que a diretoria tentou esconder no canal #diretoria-privado do V-Chat — as mensagens aparecem apagadas.',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'ressonancia-s07', recreate: true });
    },
  },
  {
    id: 14,
    act: 2,
    title: 'Mensagens Moderadas',
    appHint: 'vchat',
    answers: ['APAGAMENTO'],
    introMessage:
      'Encontrei o canal #diretoria-privado no V-Chat, mas alguém moderou e apagou as mensagens sobre o procedimento no Lucas. Talvez o log do serviço de chat tenha registrado onde o sistema guarda as mensagens moderadas.',
    hints: [
      'Procure o arquivo chat_daemon.log no V-Docs ou no Explorador de Arquivos.',
      'Leia a linha [INFO] no chat_daemon.log sobre onde permanecem as mensagens moderadas do V-Chat.',
      'Consulte as mensagens moderadas no canal #diretoria-privado seguindo a pista do chat_daemon.log.',
    ],
    successMessage:
      'APAGAMENTO... Ele planejou apagar tudo o que o Lucas testemunhou! Salvei no backup. Acabou de entrar uma foto no V-Mail (Manutencao_Sub.jpg) mostrando uma das câmaras do subsolo, mas a imagem veio toda estourada de branco.',
    onEnter(engine) {
      engine.wm.launchApp('vchat', { channel: 'diretoria-privado', recreate: true });
    },
  },
  {
    id: 15,
    act: 2,
    title: 'Foto da Câmara',
    appHint: 'vmail',
    answers: ['CRIO 02', 'CRIO02'],
    introMessage:
      'Preciso da identificação da câmara fotografada em Manutencao_Sub.jpg no V-Mail para mapear onde mantêm os outros sujeitos. A foto está completamente branca de tão estourada — veja se o pessoal da manutenção falou algo sobre a câmera no V-Chat.',
    hints: [
      'Verifique o canal #manutencao no V-Chat para ver o que o técnico comentou sobre fotos estouradas.',
      'Ajuste os controles do visualizador de Manutencao_Sub.jpg no V-Mail conforme o técnico sugeriu.',
      'A placa revelada na porta da câmara traz uma palavra seguida de dois dígitos.',
    ],
    successMessage:
      'CRIO 02! Agora temos a localização exata da ala criogênica no backup. Preciso também do nome comercial do sedativo usado nos testes da Sala Branca — chegou um e-mail de um fornecedor no V-Mail falando da Formula_X.doc.',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'backup-s04',
        mailId: 'mail-manutencao-sub-15',
        recreate: true,
      });
    },
  },
  {
    id: 16,
    act: 2,
    title: 'Fórmula do Sedativo',
    appHint: 'vdocs',
    answers: ['SOMNIX'],
    introMessage:
      'Preciso do nome comercial do sedativo usado nos testes para anexar o laudo toxicológico ao backup. O documento Formula_X.doc no V-Docs abriu todo esmagado e ilegível — veja o e-mail do Fornecedor no V-Mail.',
    hints: [
      'Leia o e-mail do Fornecedor na pasta "Backup S-04" do V-Mail.',
      'O fornecedor explica como ler o parágrafo esmagado de Formula_X.doc sem perder o texto.',
      'Copie o parágrafo sobreposto de Formula_X.doc e cole no campo limpo abaixo para ler o nome do sedativo.',
    ],
    successMessage:
      'SOMNIX! Composto registrado no backup. Agora precisamos dos discos físicos que o Julian escondeu. Eu mesma anotei onde eles ficam no canal #log-0333 do V-Chat, mas espelhei o texto na pressa para os robôs de auditoria não lerem.',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'formula-x', recreate: true });
    },
  },
  {
    id: 17,
    act: 2,
    title: 'Discos Físicos',
    appHint: 'vchat',
    answers: ['COFRE LESTE', 'COFRELESTE'],
    introMessage:
      'Eu anotei onde estão os discos físicos no canal #log-0333 do V-Chat, mas o texto ficou todo espelhado e não consigo ler daqui pelo meu terminal reduzido. O Tiago sabia exatamente o truque que eu usava — veja o e-mail dele para mim no V-Mail.',
    hints: [
      'Abra o e-mail "Tiago -> Amanda" na pasta "Backup S-04" do V-Mail.',
      'O canal #log-0333 no V-Chat contém a frase espelhada com o local dos discos físicos.',
      'Leia a mensagem desespelhada para encontrar o local de duas palavras onde os discos foram trancados.',
    ],
    successMessage:
      'COFRE LESTE! Endereço físico salvo no backup. Falta pouco para fecharmos o dossiê completo — preciso do codinome da operação militar que financia o Setor 04. A Auditoria mandou um alerta no V-Mail sobre a planilha Repasses_2026.csv.',
    onEnter(engine) {
      engine.wm.launchApp('vchat', { channel: 'log-0333', recreate: true });
    },
  },
  {
    id: 18,
    act: 2,
    title: 'Repasses Clandestinos',
    appHint: 'vdocs',
    answers: ['ECLIPSE'],
    introMessage:
      'Preciso do codinome da operação militar que financia o Setor 04. A planilha Repasses_2026.csv no V-Docs está cheia de lançamentos comuns para disfarçar — confira o e-mail da Auditoria no V-Mail para saber quais linhas importam.',
    hints: [
      'Leia o e-mail da Auditoria na pasta "Backup S-04" do V-Mail.',
      'Abra Repasses_2026.csv no V-Docs e use o filtro de horário indicado pela Auditoria.',
      'Os repasses clandestinos após a meia-noite revelam o codinome da operação militar.',
    ],
    successMessage:
      'ECLIPSE... A operação militar da AEGIS está por trás de tudo! Mais um bloco salvo no backup. Acabei de puxar um e-mail com o anexo Audio_Vance.wav no V-Mail, mas a gravação está tocando toda ao contrário!',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'repasses-2026', recreate: true });
    },
  },
  {
    id: 19,
    act: 2,
    title: 'Áudio de Vance',
    appHint: 'vmail',
    answers: ['PROTOCOLO'],
    introMessage:
      'O anexo Audio_Vance.wav no V-Mail é a última gravação do Julian antes de selar o setor, mas a voz dele sai completamente de trás para frente. Veja se os guardas no canal #seguranca do V-Chat comentaram sobre o gravador dele.',
    hints: [
      'Confira a conversa dos guardas no canal #seguranca do V-Chat.',
      'No e-mail Audio_Vance.wav no V-Mail, use o controle "⇄ Inverter Fita" no deck de áudio.',
      'Reproduza a fita invertida para descobrir a palavra final ditada pelo Dr. Vance.',
    ],
    successMessage:
      'PROTOCOLO... Ele gravou a própria confissão! Falta apenas um último arquivo para completar 100% do backup: preciso do código de assinatura de Ordem_Silencio.doc no V-Docs, mas o documento está bloqueado na tela.',
    onEnter(engine) {
      engine.wm.launchApp('vmail', {
        folder: 'backup-s04',
        mailId: 'mail-audio-vance-19',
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
      'Última prova para fecharmos 100% do backup! Preciso do código de assinatura de Ordem_Silencio.doc no V-Docs, mas o monitor exibe um bloqueio de visualização. Veja se o spooler de impressão deixou algum registro no sistema.',
    hints: [
      'Procure o arquivo print_spooler.log no V-Docs ou no Explorador de Arquivos.',
      'Leia a linha [READY] no print_spooler.log sobre como o documento Ordem_Silencio.doc é liberado.',
      'Acione a impressão do documento (Ctrl + P ou botão de imprimir) para ler o código de assinatura.',
    ],
    successMessage:
      'VANCE 01!! Backup de arquivos em 100%!! Todas as provas do Projeto Sinapse e da Operação Eclipse estão salvas e replicadas fora do alcance do Julian. O elevador do Cofre Leste acabou de destravar — conseguimos completar o Ato II!',
    onEnter(engine) {
      engine.wm.launchApp('vdocs', { docId: 'ordem-silencio', recreate: true });
    },
  },
];

// ============================================================================
// REGISTRO DOS ARQUIVOS, E-MAILS, CHATS E LOGS DO ATO II NO VANCEOS
// ============================================================================
export function registerAct2Extensions(engine) {
  const { wm, terminal } = engine;

  if (!engine.appExtensions) {
    engine.appExtensions = {
      mailFolders: [],
      chatChannels: [],
      docItems: [],
      explorerItems: [],
    };
  }

  // --------------------------------------------------------------------------
  // V-DOCS: Documentos e Logs do Ato II (Fases 11, 12, 13, 14, 16, 18, 20)
  // --------------------------------------------------------------------------
  engine.appExtensions.docItems.push(
    // FASE 11: Prontuario_S07.doc (7 contradições -> AMNESIA)
    {
      id: 'prontuario-s07',
      label: 'Prontuario_S07.doc',
      pathName: 'Prontuario_S07.doc',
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
              <div class="vdoc-doc-title">Prontuario_S07.doc — LUCAS (SALA BRANCA)</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Comparativo: Laudo Oficial Vance BioTech vs. Exame Real Interceptado
              </div>
            </div>
            <span class="vdoc-doc-stamp">7 CONTRADIÇÕES</span>
          </div>

          <div class="contradiction-tracker">
            <span style="font-size:11px; color:var(--os-text-muted);">CONTRADIÇÕES MARCADAS (<span id="p11-count">0</span>/7):</span>
            <div class="letter-slots" id="p11-slots">
              ${contradictions
                .map((_, i) => `<span class="letter-slot" data-slot="${i}">?</span>`)
                .join('')}
            </div>
          </div>

          <p style="font-size:12px; color:var(--os-text-muted); margin-bottom:10px;">
            Marque as divergências entre o <strong>Laudo Oficial</strong> e o <strong>Exame Real</strong>:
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
                'Meu Deus... as 7 contradições formam exatamente a sequela que eles estavam provocando no Lucas. Mande essa palavra no terminal!'
              );
            }
          });
        });
      },
    },

    // FASE 12 (Pista diegética): Guia_Cripto.txt
    {
      id: 'guia-cripto',
      label: 'Guia_Cripto.txt',
      pathName: 'Guia_Cripto.txt',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Guia_Cripto.txt — Gateway Externo V-Mail</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Departamento de Segurança da Informação · VanceOS v4.2
              </div>
            </div>
            <span class="vdoc-doc-stamp">MANUAL TI</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[POLÍTICA DE TRANSPORTE — GATEWAY AEGIS]

1. Toda correspondência enviada para domínios externos (@aegis-sec.mil) tem o campo
   ASSUNTO (Subject) codificado automaticamente em Base64 antes de sair do Setor 04.

2. Para auditar um assunto codificado em Base64 no terminal do navegador, utilize
   a função padrão JavaScript no Console:

   atob("TEXTO_EM_BASE64")

3. Exemplo de auditoria:
   Entrada:  U0VUT1IgMDQ=
   Comando:  atob("U0VUT1IgMDQ=")
   Saída:    SETOR 04</div>
        `;
      },
    },

    // FASE 13: Ressonancia_S07.img (Canal Azul -> HIPOCAMPO)
    {
      id: 'ressonancia-s07',
      label: 'Ressonancia_S07.img',
      pathName: 'Ressonancia_S07.img',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Ressonancia_S07.img — Mapeamento Cerebral Axial</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Visualizador Espectral RGB // Sujeito S-07 (Lucas)
              </div>
            </div>
            <span class="vdoc-doc-stamp">IMAGEM RGB</span>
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
              <button class="app-btn" id="mri-reset-btn" type="button">↺ Restaurar Canais</button>
            </div>
          </div>
        `;

        const canvas = paper.querySelector('#mri-rgb-canvas');
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;

        const blueCanvas = document.createElement('canvas');
        blueCanvas.width = W;
        blueCanvas.height = H;
        const bCtx = blueCanvas.getContext('2d');
        bCtx.fillStyle = '#000000';
        bCtx.fillRect(0, 0, W, H);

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

        bCtx.fillStyle = 'rgba(180, 225, 255, 0.28)';
        bCtx.fillRect(58, H / 2 - 30, W - 116, 60);
        bCtx.strokeStyle = '#ffffff';
        bCtx.lineWidth = 2;
        bCtx.strokeRect(58, H / 2 - 30, W - 116, 60);

        bCtx.fillStyle = '#ffffff';
        bCtx.font = 'bold 11px "JetBrains Mono", monospace';
        bCtx.textAlign = 'center';
        bCtx.fillText('REGIÃO CEREBRAL ATINGIDA:', W / 2, H / 2 - 11);

        bCtx.font = 'bold 30px "JetBrains Mono", monospace';
        bCtx.fillText('HIPOCAMPO', W / 2, H / 2 + 20);

        const blueMaskData = bCtx.getImageData(0, 0, W, H).data;
        const basePixels = new Uint8ClampedArray(W * H * 4);
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const idx = (y * W + x) * 4;
            const waveR = Math.sin(x * 0.17 + y * 0.09) * 90 + Math.random() * 165;
            const waveG = Math.cos(x * 0.11 - y * 0.21) * 95 + Math.random() * 160;
            const decoyGrid = x % 9 < 2 || y % 9 < 2 ? 75 : 0;

            basePixels[idx] = Math.min(255, Math.max(25, Math.floor(waveR + decoyGrid)));
            basePixels[idx + 1] = Math.min(255, Math.max(20, Math.floor(waveG + decoyGrid)));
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
              'O exame ficou nítido! Dá pra ler exatamente qual parte do cérebro do Lucas foi atingida.'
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

    // FASE 14 (Pista diegética): chat_daemon.log
    {
      id: 'chat-daemon-log',
      label: 'chat_daemon.log',
      pathName: 'chat_daemon.log',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">chat_daemon.log — Serviço de Moderação V-Chat</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                /var/log/vanceos/chat_daemon.log
              </div>
            </div>
            <span class="vdoc-doc-stamp">SYSTEM LOG</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[03:00:11] [DAEMON] V-Chat moderation daemon v4.2 iniciado no Setor 04.
[03:01:44] [MOD] Canal #diretoria-privado sinalizado por violação de sigilo.
[03:02:09] [MOD] 3 mensagens ocultadas na camada visual do cliente.
<span class="log-warn">[03:02:10] [INFO] Mensagens moderadas permanecem no atributo DOM data-msg</span>
[03:04:52] [DAEMON] Retenção de auditoria ativa; purga física desabilitada.</div>
        `;
      },
    },

    // FASE 16: Formula_X.doc (line-height: 0.2 -> SOMNIX)
    {
      id: 'formula-x',
      label: 'Formula_X.doc',
      pathName: 'Formula_X.doc',
      render(paper) {
        const formulaText = `MANUAL FARMACOLÓGICO RESTRITO — SETOR 04 (SALA BRANCA)\nNome comercial do composto sedativo usado nos testes: SOMNIX (C18H21NO4).\nAdministração contínua via nebulização aérea na concentração de 12mg/L.\nEfeito primário: Supressão REM e bloqueio de consolidação sináptica.`;

        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Formula_X.doc — Ficha do Composto Sedativo</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Lote Experimental #07 // Erro de Formatação
              </div>
            </div>
            <span class="vdoc-doc-stamp">FORMATAÇÃO</span>
          </div>

          <div id="crushed-formula-paragraph" class="crushed-formula-box" style="line-height: 0.2; white-space: pre-line;">${formulaText}</div>

          <div style="display:flex; gap:8px; align-items:center; margin-bottom:8px;">
            <button class="app-btn phosphor" id="copy-formula-btn" type="button">📋 Copiar Parágrafo</button>
            <span id="copy-formula-status" style="font-family:var(--font-mono); font-size:11px; color:#4ade80;"></span>
          </div>

          <label for="formula-paste-notes" style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
            Campo de Texto Limpo (Cole aqui):
          </label>
          <textarea id="formula-paste-notes" class="formula-paste-area" placeholder="Cole o texto aqui para leitura limpa..."></textarea>
        `;

        const copyBtn = paper.querySelector('#copy-formula-btn');
        const statusEl = paper.querySelector('#copy-formula-status');
        const pasteBox = paper.querySelector('#formula-paste-notes');

        copyBtn?.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(formulaText);
            statusEl.textContent = '✓ Copiado! Cole no campo de texto abaixo (Ctrl+V).';
            audio.playKeyClick(180);
            pasteBox?.focus();
          } catch {
            pasteBox.value = formulaText;
            statusEl.textContent = '✓ Texto transferido para o campo abaixo.';
          }
        });

        pasteBox?.addEventListener('paste', () => {
          setTimeout(() => {
            if (pasteBox.value.toUpperCase().includes('SOMNIX')) {
              audio.playSuccessChime();
              terminal.reactOnce(
                'l16-pasted',
                'Agora dá pra ler o nome comercial do sedativo claramente! Envie essa chave no terminal.'
              );
            }
          }, 50);
        });
      },
    },

    // FASE 18: Repasses_2026.csv (Filtro > 00:00 -> ECLIPSE)
    {
      id: 'repasses-2026',
      label: 'Repasses_2026.csv',
      pathName: 'Repasses_2026.csv',
      render(paper) {
        const rows = [
          { date: '15/04/2026', time: '09:12', origin: 'Vance Corporate', amount: '$42,000', codename: 'MANUTENCAO-LAB', clandestine: false },
          { date: '15/04/2026', time: '14:35', origin: 'BioSupply SA', amount: '$18,500', codename: 'REAGENTES-04', clandestine: false },
          { date: '16/04/2026', time: '00:18', origin: 'AEGIS Black Budget', amount: '$640,000', codename: 'ECLIPSE', clandestine: true },
          { date: '16/04/2026', time: '11:04', origin: 'Vance Corporate', amount: '$29,200', codename: 'CRIOGENIA-BASE', clandestine: false },
          { date: '17/04/2026', time: '16:50', origin: 'MedTech Logistics', amount: '$12,900', codename: 'INSUMOS-S04', clandestine: false },
          { date: '18/04/2026', time: '01:44', origin: 'AEGIS Defesa Div. 9', amount: '$1,250,000', codename: 'ECLIPSE', clandestine: true },
          { date: '18/04/2026', time: '19:20', origin: 'Vance Corporate', amount: '$55,000', codename: 'SEGURANCA-EXT', clandestine: false },
          { date: '19/04/2026', time: '03:33', origin: 'AEGIS Comando Central', amount: '$890,000', codename: 'ECLIPSE', clandestine: true },
        ];

        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Repasses_2026.csv — Movimentações do Setor 04</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Auditoria Financeira // Exercício 2026
              </div>
            </div>
            <span class="vdoc-doc-stamp">CSV</span>
          </div>

          <div class="finance-filter-bar">
            <span>FILTRAR POR HORÁRIO:</span>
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
                <th>OPERAÇÃO</th>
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
                      ? `<span style="color:var(--os-text-dim);">[RESTRITO]</span>`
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
              'Olha os repasses milionários da AEGIS depois da meia-noite! Esse é o codinome da operação militar.'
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

    // FASE 20 (Pista diegética): print_spooler.log
    {
      id: 'print-spooler-log',
      label: 'print_spooler.log',
      pathName: 'print_spooler.log',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">print_spooler.log — Fila de Impressão Corporativa</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                /var/log/vanceos/print_spooler.log
              </div>
            </div>
            <span class="vdoc-doc-stamp">SPOOLER LOG</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[03:31:02] [SPOOL] Serviço de impressão segura inicializado.
[03:31:18] [DRM] Arquivo Ordem_Silencio.doc bloqueado em saída de vídeo (@media screen).
<span class="log-warn">[03:31:19] [READY] Documento liberado apenas na folha de impressão (@media print)</span>
[03:31:20] [INFO] Acione Ctrl + P com Ordem_Silencio.doc aberto para gerar a folha física.</div>
        `;
      },
    },

    // FASE 20: Ordem_Silencio.doc (@media print -> VANCE 01)
    {
      id: 'ordem-silencio',
      label: 'Ordem_Silencio.doc',
      pathName: 'Ordem_Silencio.doc',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Ordem_Silencio.doc — Diretiva Final de Contenção</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Classificação: Restrito // Bloqueio de Tela Ativo
              </div>
            </div>
            <span class="vdoc-doc-stamp">BLOQUEADO</span>
          </div>

          <div class="print-blocker-screen" id="ordem-screen-blocker">
            <div class="print-blocker-icon">⛔</div>
            <div class="print-blocker-title">Visualização proibida em monitor.</div>
            <p style="font-size:12px; color:var(--os-text-muted); margin-bottom:16px; line-height:1.6;">
              Este documento corporativo está bloqueado para leitura direta na tela.<br/>
              Verifique a fila de impressão para emissão física autorizada.
            </p>
            <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
              <button class="app-btn primary" id="btn-trigger-print" type="button">🖨 Imprimir Documento (Ctrl + P)</button>
              <button class="app-btn phosphor" id="btn-sim-print-preview" type="button">👁 Prévia da Folha de Impressão</button>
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
                [FOLHA DE IMPRESSÃO GERADA]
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
            'A folha de impressão revelou a assinatura de comando do Julian! Mande esse código para fecharmos 100% do backup!'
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

        engine.addLevelListener(window, 'beforeprint', () => {
          showInlinePrintPreview();
        });
      },
    }
  );

  // --------------------------------------------------------------------------
  // V-MAIL: Pasta "Backup S-04" (E-mails das Fases 11, 12, 15, 16, 17, 18, 19)
  // --------------------------------------------------------------------------
  engine.appExtensions.mailFolders.push({
    id: 'backup-s04',
    label: 'Backup S-04',
    badgeClass: 'alert',
    mails: [
      // FASE 11 (Pista diegética): Neurologia
      {
        id: 'mail-neurologia-11',
        sender: 'Dra. Clara Rezende — Neurologia <neuro@vancebiotech.corp>',
        subject: 'Neurologia // Divergências em Prontuario_S07.doc',
        date: '19/04 02:41',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Neurologia // Divergências em Prontuario_S07.doc</div>
              <div class="vmail-headers">
                <span>De: Dra. Clara Rezende &lt;neuro@vancebiotech.corp&gt;</span>
                <span>Para: Dra. Amanda Salles &lt;a.salles@vancebiotech.corp&gt;</span>
                <span>Data: 19/04 02:41</span>
              </div>
            </div>
            <div class="vmail-body">Amanda,

Cruzei os dois laudos em Prontuario_S07.doc; há 7 contradições que formam as iniciais da sequela.

Não deixe o Julian perceber que você acessou o exame real da Sala Branca.

— Dra. Clara (Neurologia)</div>
          `;
        },
      },

      // FASE 12: Diretoria_AEGIS.eml (Q09CQUlBIDA3 -> COBAIA 07)
      {
        id: 'mail-diretoria-aegis-12',
        sender: 'Dr. Julian Vance <j.vance@vancebiotech.corp>',
        subject: 'Diretoria_AEGIS.eml — Assunto: Q09CQUlBIDA3',
        date: '19/04 02:55',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Q09CQUlBIDA3</div>
              <div class="vmail-headers">
                <span>Arquivo: Diretoria_AEGIS.eml</span>
                <span>De: Dr. Julian Vance &lt;j.vance@vancebiotech.corp&gt;</span>
                <span>Para: Conselho Diretor AEGIS &lt;board@aegis-sec.mil&gt;</span>
                <span>Data: 19/04 02:55</span>
              </div>
            </div>
            <div class="vmail-body">Senhores,

A transferência para a Sala Branca foi concluída antes da invasão da Dra. Amanda. Conforme norma do gateway externo (Guia_Cripto.txt), o assunto deste comunicado foi transmitido codificado:</div>

            <div class="base64-block">
              <code id="base64-secret-str">Q09CQUlBIDA3</code>
              <button class="app-btn primary" id="btn-copy-b64" type="button">📋 Copiar Assunto</button>
            </div>
          `;

          readerEl.querySelector('#btn-copy-b64')?.addEventListener('click', async () => {
            audio.playKeyClick(160);
            try {
              await navigator.clipboard.writeText('Q09CQUlBIDA3');
            } catch {}
          });
        },
      },

      // FASE 15: Manutencao_Sub.jpg (Exposição + Contraste -> CRIO 02)
      {
        id: 'mail-manutencao-sub-15',
        sender: 'Manutenção Subsolo <manutencao@vancebiotech.corp>',
        subject: 'ANEXO: Manutencao_Sub.jpg (Flash Estourado)',
        date: '19/04 03:04',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">ANEXO: Manutencao_Sub.jpg</div>
              <div class="vmail-headers">
                <span>De: Manutenção Subsolo &lt;manutencao@vancebiotech.corp&gt;</span>
                <span>Status da Captura: Superexposição (+2.8 EV)</span>
              </div>
            </div>

            <div class="imaging-workbench">
              <div class="imaging-canvas-frame" style="background:#ffffff;">
                <canvas id="crio-photo-canvas" class="imaging-canvas" width="340" height="230"></canvas>
              </div>
              <div class="slider-panel">
                <div class="slider-group">
                  <div class="slider-head"><span>EXPOSIÇÃO</span><span id="crio-exp-val">+96%</span></div>
                  <input id="crio-exp" type="range" min="-100" max="100" value="96" />
                </div>
                <div class="slider-group">
                  <div class="slider-head"><span>CONTRASTE</span><span id="crio-con-val">15%</span></div>
                  <input id="crio-con" type="range" min="10" max="300" value="15" />
                </div>
              </div>
            </div>
          `;

          const canvas = readerEl.querySelector('#crio-photo-canvas');
          const ctx = canvas.getContext('2d');
          const W = canvas.width;
          const H = canvas.height;

          const scene = document.createElement('canvas');
          scene.width = W;
          scene.height = H;
          const sCtx = scene.getContext('2d');

          sCtx.fillStyle = '#0c131c';
          sCtx.fillRect(0, 0, W, H);

          sCtx.fillStyle = '#182433';
          sCtx.fillRect(28, 18, W - 56, H - 36);
          sCtx.strokeStyle = '#475569';
          sCtx.lineWidth = 3;
          sCtx.strokeRect(28, 18, W - 56, H - 36);

          sCtx.fillStyle = '#1e3a5f';
          sCtx.fillRect(62, 42, W - 124, 72);
          sCtx.strokeStyle = '#93c5fd';
          sCtx.lineWidth = 2;
          sCtx.strokeRect(62, 42, W - 124, 72);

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
            const exp = Number(expSlider.value);
            const con = Number(conSlider.value) / 100;

            expVal.textContent = `${exp >= 0 ? '+' : ''}${exp}%`;
            conVal.textContent = `${conSlider.value}%`;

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
                'A foto finalmente ficou legível! Olha a placa metálica na porta da câmara!'
              );
            }
          };

          expSlider.addEventListener('input', renderPhoto);
          conSlider.addEventListener('input', renderPhoto);
          renderPhoto();
        },
      },

      // FASE 16 (Pista diegética): Fornecedor
      {
        id: 'mail-fornecedor-16',
        sender: 'Fornecedor Químico <pedidos@biosupply-ind.com>',
        subject: 'Fornecedor // Erro de formatação em Formula_X.doc',
        date: '19/04 03:09',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Fornecedor // Erro de formatação em Formula_X.doc</div>
              <div class="vmail-headers">
                <span>De: BioSupply Industrial &lt;pedidos@biosupply-ind.com&gt;</span>
                <span>Para: Laboratório Setor 04 &lt;lab04@vancebiotech.corp&gt;</span>
                <span>Data: 19/04 03:09</span>
              </div>
            </div>
            <div class="vmail-body">Prezados,

O arquivo Formula_X.doc veio com erro de espaçamento (line-height: 0.2); copie o parágrafo e cole num campo de texto para ler.

Atenciosamente,
Logística Farmacológica BioSupply</div>
          `;
        },
      },

      // FASE 17 (Pista diegética): Tiago -> Amanda
      {
        id: 'mail-tiago-amanda-17',
        sender: 'Tiago Mendes <t.mendes@vancebiotech.corp>',
        subject: 'Tiago -> Amanda // Sobre suas notas no Log_0333',
        date: '19/04 03:16',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Tiago -&gt; Amanda // Sobre suas notas no Log_0333</div>
              <div class="vmail-headers">
                <span>De: Tiago Mendes &lt;t.mendes@vancebiotech.corp&gt;</span>
                <span>Para: Dra. Amanda Salles &lt;a.salles@vancebiotech.corp&gt;</span>
                <span>Data: 19/04 03:16</span>
              </div>
            </div>
            <div class="vmail-body">Amanda,

Eu sei que você continua usando inversão horizontal (scaleX(-1)) nas mensagens do Log_0333 para burlar os bots de leitura da diretoria.

Se alguém de fora precisar ler onde ficaram os discos físicos, basta inverter de volta ou remover o scaleX(-1) no estilo do bloco.

— Tiago</div>
          `;
        },
      },

      // FASE 18 (Pista diegética): Auditoria
      {
        id: 'mail-auditoria-18',
        sender: 'Auditoria Interna <auditoria@vancebiotech.corp>',
        subject: 'Auditoria // Anomalia em Repasses_2026.csv',
        date: '19/04 03:22',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Auditoria // Anomalia em Repasses_2026.csv</div>
              <div class="vmail-headers">
                <span>De: Auditoria Interna &lt;auditoria@vancebiotech.corp&gt;</span>
                <span>Para: Compliance &lt;compliance@vancebiotech.corp&gt;</span>
                <span>Data: 19/04 03:22</span>
              </div>
            </div>
            <div class="vmail-body">Relatório Preliminar:

Todos os pagamentos clandestinos em Repasses_2026.csv foram lançados após as 00:00.

Use o filtro de horário na planilha no V-Docs para isolar os repasses da madrugada e identificar o codinome da operação financiadora.</div>
          `;
        },
      },

      // FASE 19: Audio_Vance.wav (Deck Reversível -> PROTOCOLO)
      {
        id: 'mail-audio-vance-19',
        sender: 'Dr. Julian Vance <j.vance@vancebiotech.corp>',
        subject: 'ANEXO: Audio_Vance.wav (Gravação Sala de Controle)',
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
              <div class="vmail-subject">ANEXO: Audio_Vance.wav</div>
              <div class="vmail-headers">
                <span>De: Gravador Pessoal — Sala de Controle</span>
                <span>Arquivo: Audio_Vance.wav</span>
              </div>
            </div>

            <div class="tape-deck-card">
              <div class="tape-deck-header">
                <span>📼 DECK DE ÁUDIO — Audio_Vance.wav</span>
                <span id="tape-dir-pill" class="tape-direction-pill rev">◄◄ ROTAÇÃO INVERTIDA</span>
              </div>

              <canvas id="tape-wave-canvas" class="tape-waveform-canvas" width="420" height="76"></canvas>

              <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                <button class="app-btn primary" id="tape-play-btn" type="button">▶ Reproduzir Fita</button>
                <button class="app-btn phosphor" id="tape-invert-btn" type="button">⇄ Inverter Fita</button>
              </div>

              <div class="tape-transcript-box" id="tape-transcript">
                Pronto para reprodução.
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
                '◄◄ [ÁUDIO REVERSO]: "...OLOCOTORP ...o raicini .ecnaV nailuJ .rD..."';
            } else {
              transcriptEl.style.color = '#4ade80';
              transcriptEl.textContent =
                '►► [ÁUDIO NORMAL]: "Dr. Julian Vance. Selar o Setor 04 imediatamente. Iniciar o... PROTOCOLO."';
              terminal.reactOnce(
                'l19-reversed',
                'Agora sim deu pra entender o que o Julian disse no final da gravação! Mande essa palavra no terminal.'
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
            dirPill.textContent = isReversed ? '◄◄ ROTAÇÃO INVERTIDA' : '►► ROTAÇÃO NORMAL';
            dirPill.className = `tape-direction-pill ${isReversed ? 'rev' : 'fwd'}`;
            startPlayback();
          });
        },
      },
    ],
  });

  // --------------------------------------------------------------------------
  // V-CHAT: Canais do Ato II (#lab-neuro, #diretoria-privado, #manutencao, #log-0333, #seguranca)
  // --------------------------------------------------------------------------
  engine.appExtensions.chatChannels.push(
    // FASE 13 (Pista diegética): #lab-neuro
    {
      id: 'lab-neuro',
      label: '# lab-neuro',
      badge: 'RGB',
      title: '# lab-neuro — Equipe de Neuroimagem',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Dr. Henrique (Neuroimagem)</span><span class="chat-time">02:58</span></div>
            <div class="chat-text">Pessoal, o scanner da Sala Branca voltou a jogar interferência pesada na Ressonancia_S07.img.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Dra. Paula (Lab Neuro)</span><span class="chat-time">02:59</span></div>
            <div class="chat-text">O mapeamento limpo fica só no canal Azul (B); zere Vermelho e Verde nos sliders RGB do visualizador.</div>
          </div>
        `;
      },
    },

    // FASE 14: #diretoria-privado (data-msg -> APAGAMENTO)
    {
      id: 'diretoria-privado',
      label: '# diretoria-privado',
      badge: 'DEL',
      badgeClass: 'alert',
      title: '# diretoria-privado — Canal Moderado',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Sistema de Moderação</span><span class="chat-time">03:01</span></div>
            <div class="chat-text">3 mensagens violaram a Diretiva de Confidencialidade e foram ocultadas visualmente.</div>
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
        `;
      },
    },

    // FASE 15 (Pista diegética): #manutencao
    {
      id: 'manutencao',
      label: '# manutencao',
      badge: 'CAM',
      title: '# manutencao — Equipe Técnica Subsolo',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Marcos (Manutenção)</span><span class="chat-time">03:05</span></div>
            <div class="chat-text">A foto Manutencao_Sub.jpg que subiu pro V-Mail saiu toda estourada de branco por causa do flash do corredor.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Renato (Técnico)</span><span class="chat-time">03:06</span></div>
            <div class="chat-text">Tranquilo — se baixar a exposição e subir o contraste no visualizador, dá pra ler a placa.</div>
          </div>
        `;
      },
    },

    // FASE 17: #log-0333 (scaleX(-1) -> COFRE LESTE)
    {
      id: 'log-0333',
      label: '# log-0333',
      badge: '03:33',
      title: '# log-0333 — Anotação de Backup',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Dra. Amanda Salles</span><span class="chat-time">03:33</span></div>
            <div class="chat-text">Registro salvo no Log_0333:</div>
            <div id="mirrored-log-0333" class="mirrored-message-box" style="transform: scaleX(-1);">
              DISCOS FÍSICOS DO PROJETO SINAPSE TRANCADOS POR VANCE NO: COFRE LESTE
            </div>
          </div>
        `;
      },
    },

    // FASE 19 (Pista diegética): #seguranca
    {
      id: 'seguranca',
      label: '# seguranca',
      badge: 'WAV',
      title: '# seguranca — Turno da Sala de Controle',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Guarda Freitas</span><span class="chat-time">03:28</span></div>
            <div class="chat-text">Ouviu o arquivo Audio_Vance.wav que caiu no V-Mail? Parece chiado ao contrário.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Guarda Lima</span><span class="chat-time">03:29</span></div>
            <div class="chat-text">O gravador pessoal do Dr. Vance sempre salva com rotação invertida por segurança. É só acionar "Inverter Fita" no deck que toca normal.</div>
          </div>
        `;
      },
    }
  );

  // --------------------------------------------------------------------------
  // EXPLORADOR: Atalhos de todos os arquivos e logs do Ato II
  // --------------------------------------------------------------------------
  engine.appExtensions.explorerItems.push(
    { name: 'Prontuario_S07.doc', icon: '🩺', meta: 'V-Docs · Fase 11', open: () => wm.launchApp('vdocs', { docId: 'prontuario-s07', recreate: true }) },
    { name: 'Diretoria_AEGIS.eml', icon: '🔐', meta: 'V-Mail · Fase 12', open: () => wm.launchApp('vmail', { folder: 'backup-s04', mailId: 'mail-diretoria-aegis-12', recreate: true }) },
    { name: 'Guia_Cripto.txt', icon: '📘', meta: 'V-Docs · Cripto', open: () => wm.launchApp('vdocs', { docId: 'guia-cripto', recreate: true }) },
    { name: 'Ressonancia_S07.img', icon: '🧠', meta: 'V-Docs · Fase 13', open: () => wm.launchApp('vdocs', { docId: 'ressonancia-s07', recreate: true }) },
    { name: 'chat_daemon.log', icon: '🗒', meta: 'Log · V-Chat', open: () => wm.launchApp('vdocs', { docId: 'chat-daemon-log', recreate: true }) },
    { name: 'Manutencao_Sub.jpg', icon: '📷', meta: 'V-Mail · Fase 15', open: () => wm.launchApp('vmail', { folder: 'backup-s04', mailId: 'mail-manutencao-sub-15', recreate: true }) },
    { name: 'Formula_X.doc', icon: '⚗', meta: 'V-Docs · Fase 16', open: () => wm.launchApp('vdocs', { docId: 'formula-x', recreate: true }) },
    { name: 'Log_0333.chat', icon: '🪞', meta: 'V-Chat · Fase 17', open: () => wm.launchApp('vchat', { channel: 'log-0333', recreate: true }) },
    { name: 'Repasses_2026.csv', icon: '💰', meta: 'V-Docs · Fase 18', open: () => wm.launchApp('vdocs', { docId: 'repasses-2026', recreate: true }) },
    { name: 'Audio_Vance.wav', icon: '📼', meta: 'V-Mail · Fase 19', open: () => wm.launchApp('vmail', { folder: 'backup-s04', mailId: 'mail-audio-vance-19', recreate: true }) },
    { name: 'print_spooler.log', icon: '🗒', meta: 'Log · Impressão', open: () => wm.launchApp('vdocs', { docId: 'print-spooler-log', recreate: true }) },
    { name: 'Ordem_Silencio.doc', icon: '🖨', meta: 'V-Docs · Fase 20', open: () => wm.launchApp('vdocs', { docId: 'ordem-silencio', recreate: true }) }
  );
}
