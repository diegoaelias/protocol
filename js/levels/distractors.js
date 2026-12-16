/**
 * VANCE PROTOCOL — Ruído Corporativo Realista ("Agulha no Palheiro")
 * Popula V-Mail, V-Chat, V-Docs e Explorador com comunicados de RH, escalas,
 * manutenção trivial e conversas cotidianas para exigir leitura e triagem real.
 */

export function registerDistractorNoise(engine) {
  const { wm } = engine;

  if (!engine.appExtensions) {
    engine.appExtensions = {
      mailFolders: [],
      chatChannels: [],
      docItems: [],
      explorerItems: [],
    };
  }

  // --------------------------------------------------------------------------
  // V-MAIL: Pasta "Corporativo & RH" (E-mails distratores realistas)
  // --------------------------------------------------------------------------
  engine.appExtensions.mailFolders.push({
    id: 'rh-corporativo',
    label: 'Corporativo & RH',
    mails: [
      {
        id: 'noise-rh-biometria',
        sender: 'Recursos Humanos <rh@vancebiotech.corp>',
        subject: 'RH // Recadastramento Biométrico Anual — Prazo 30/04',
        date: '16/04 09:15',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">RH // Recadastramento Biométrico Anual — Prazo 30/04</div>
              <div class="vmail-headers">
                <span>De: Recursos Humanos &lt;rh@vancebiotech.corp&gt;</span>
                <span>Para: Todos os Colaboradores</span>
                <span>Data: 16/04 09:15</span>
              </div>
            </div>
            <div class="vmail-body">Prezados colaboradores,

Lembramos que todos os funcionários dos níveis -1 a -4 devem atualizar a foto do crachá funcional no balcão do RH até o dia 30/04.

Crachás não recadastrados perderão acesso automático ao estacionamento coberto e ao refeitório noturno.

Atenciosamente,
Coordenação de Pessoas — Vance BioTech</div>
          `;
        },
      },
      {
        id: 'noise-refeitorio',
        sender: 'Copa & Refeitório <copa@vancebiotech.corp>',
        subject: 'Cardápio da Semana 16 — Turno Noturno',
        date: '17/04 11:40',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Cardápio da Semana 16 — Turno Noturno</div>
              <div class="vmail-headers">
                <span>De: Copa &amp; Refeitório &lt;copa@vancebiotech.corp&gt;</span>
                <span>Data: 17/04 11:40</span>
              </div>
            </div>
            <div class="vmail-body">Olá equipe,

Segue o cardápio do refeitório subterrâneo para o turno da noite:
• Segunda: Filé de frango grelhado, arroz integral e creme de milho
• Terça: Macarronada à bolonhesa e salada verde
• Quarta: Escondidinho de carne seca e suco de maracujá
• Quinta: Peixe assado com batatas coradas
• Sexta: Strogonoff de carne e arroz branco

Obs.: A máquina de café expresso do corredor B segue aguardando peça de reposição.</div>
          `;
        },
      },
      {
        id: 'noise-facilities-ar',
        sender: 'Facilities & Predial <facilities@vancebiotech.corp>',
        subject: 'Manutenção Preventiva — Filtros de Ar (Ala Sul)',
        date: '17/04 16:05',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Manutenção Preventiva — Filtros de Ar (Ala Sul)</div>
              <div class="vmail-headers">
                <span>De: Facilities &amp; Predial &lt;facilities@vancebiotech.corp&gt;</span>
                <span>Data: 17/04 16:05</span>
              </div>
            </div>
            <div class="vmail-body">Informamos que os filtros HEPA da Ala Sul (escritórios administrativos) passaram por limpeza trimestral sem intercorrências.

Pressão nominal nos andares superiores mantida em 101 kPa. Nenhuma ação necessária por parte das equipes.</div>
          `;
        },
      },
      {
        id: 'noise-ti-impressoras',
        sender: 'Suporte de Impressão <print@vancebiotech.corp>',
        subject: 'TI // Troca de Toner — Impressora Corredor 02',
        date: '18/04 14:22',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">TI // Troca de Toner — Impressora Corredor 02</div>
              <div class="vmail-headers">
                <span>De: Suporte de Impressão &lt;print@vancebiotech.corp&gt;</span>
                <span>Data: 18/04 14:22</span>
              </div>
            </div>
            <div class="vmail-body">Chamado #4190 encerrado.

O cartucho de toner preto da impressora multifuncional do Corredor 02 foi substituído. Pedimos que evitem imprimir relatórios coloridos sem aprovação prévia da gerência.</div>
          `;
        },
      },
      {
        id: 'noise-tiago-relogio',
        sender: 'Marina Costa <m.costa@vancebiotech.corp>',
        subject: 'Re: Café na sexta + mania do Tiago',
        date: '15/04 18:10',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Re: Café na sexta + mania do Tiago</div>
              <div class="vmail-headers">
                <span>De: Marina Costa &lt;m.costa@vancebiotech.corp&gt;</span>
                <span>Para: Dra. Amanda Salles &lt;a.salles@vancebiotech.corp&gt;</span>
                <span>Data: 15/04 18:10</span>
              </div>
            </div>
            <div class="vmail-body">Amanda,

Você viu que o Tiago chegou adiantado de novo na reunião de terça? Ele tem aquela mania esquisita de sempre atrasar o relógio dele em 3 horas — diz que ajuda a pensar fora do ritmo da diretoria.

Se a gente sobreviver a essa auditoria de abril, pago um café decente lá fora na sexta!

Beijo,
Marina</div>
          `;
        },
      },
    ],
  });

  // --------------------------------------------------------------------------
  // V-CHAT: Canais distratores (#geral-estacao e #rh-avisos)
  // --------------------------------------------------------------------------
  engine.appExtensions.chatChannels.push(
    {
      id: 'geral-estacao',
      label: '# geral-estacao',
      title: '# geral-estacao — Conversa Geral',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Carlos (Almoxarifado)</span><span class="chat-time">18/04 15:10</span></div>
            <div class="chat-text">Alguém pegou o carrinho de caixas do nível -2? Preciso descarregar o lote de luvas nitrílicas antes das 17h.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Beatriz (Recepção)</span><span class="chat-time">18/04 15:14</span></div>
            <div class="chat-text">Vi perto do elevador de serviço da Ala Sul agora há pouco.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Rafael (Suporte)</span><span class="chat-time">18/04 19:42</span></div>
            <div class="chat-text">A máquina de café do corredor B ainda está soltando só água morna. Melhor trazer garrafa térmica no turno da noite.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Fernanda (Clínica)</span><span class="chat-time">18/04 21:05</span></div>
            <div class="chat-text">Quem fecha a escala de domingo? Troquei meu plantão com o Renato semana passada.</div>
          </div>
        `;
      },
    },
    {
      id: 'rh-avisos',
      label: '# rh-avisos',
      title: '# rh-avisos — Comunicados Internos',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">RH Corporativo</span><span class="chat-time">14/04 10:00</span></div>
            <div class="chat-text">Lembrete: solicitações de férias para o segundo semestre devem ser enviadas até o dia 25 no portal interno.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">RH Corporativo</span><span class="chat-time">17/04 13:30</span></div>
            <div class="chat-text">O simulado de evacuação do prédio administrativo foi reagendado para maio.</div>
          </div>
        `;
      },
    }
  );

  // --------------------------------------------------------------------------
  // V-DOCS: Documentos distratores realistas
  // --------------------------------------------------------------------------
  engine.appExtensions.docItems.push(
    {
      id: 'escala-turnos',
      label: 'Escala_Turnos_Abril.doc',
      pathName: 'Escala_Turnos_Abril.doc',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Escala_Turnos_Abril.doc — Plantões Subterrâneos</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Coordenação Operacional // Exercício Abril
              </div>
            </div>
            <span class="vdoc-doc-stamp">ROTINA</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">TURNO A (06:00 - 14:00): Pires, Bento, Helena M.
TURNO B (14:00 - 22:00): Rocha, Teles, Marcos
TURNO C (22:00 - 06:00): Freitas, Lima (Ronda Interna)

Observação: Trocas de turno devem ser registradas com 24h de antecedência no ramal 204.</div>
        `;
      },
    },
    {
      id: 'inventario-almox',
      label: 'Inventario_Almox.csv',
      pathName: 'Inventario_Almox.csv',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Inventario_Almox.csv — Suprimentos Gerais</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Almoxarifado Nível -2
              </div>
            </div>
            <span class="vdoc-doc-stamp">ESTOQUE</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">ITEM,QTD,STATUS
Luvas Nitrílicas (cx),142,OK
Papel A4 75g (resma),38,OK
Toner Preto HP-85,4,REPOR
Soro Fisiológico 500ml,96,OK
Lâmpadas LED Tubulares,12,OK
Café Torrado 500g,0,CRÍTICO</div>
        `;
      },
    },
    {
      id: 'manual-boas-praticas',
      label: 'Boas_Praticas_Lab.pdf',
      pathName: 'Boas_Praticas_Lab.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">Boas_Praticas_Lab.pdf — Segurança Ocupacional</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Comitê Interno de Biossegurança
              </div>
            </div>
            <span class="vdoc-doc-stamp">NORMA</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">1. É obrigatório o uso de jaleco fechado e crachá visível em todos os corredores do subsolo.
2. Não consumir alimentos próximos às bancadas de calibração.
3. Em caso de queda de energia, aguarde o gerador auxiliar estabilizar antes de operar elevadores.</div>
        `;
      },
    }
  );

  // --------------------------------------------------------------------------
  // EXPLORADOR: Atalhos distratores sem labels de "Fase XX"
  // --------------------------------------------------------------------------
  engine.appExtensions.explorerItems.push(
    { name: 'Escala_Turnos_Abril.doc', icon: '📅', meta: 'V-Docs · Escala', open: () => wm.launchApp('vdocs', { docId: 'escala-turnos', recreate: true }) },
    { name: 'Inventario_Almox.csv', icon: '📦', meta: 'V-Docs · Estoque', open: () => wm.launchApp('vdocs', { docId: 'inventario-almox', recreate: true }) },
    { name: 'Boas_Praticas_Lab.pdf', icon: '📋', meta: 'V-Docs · Norma', open: () => wm.launchApp('vdocs', { docId: 'manual-boas-praticas', recreate: true }) },
    { name: 'RH_Biometria.eml', icon: '✉', meta: 'V-Mail · RH', open: () => wm.launchApp('vmail', { folder: 'rh-corporativo', mailId: 'noise-rh-biometria', recreate: true }) },
    { name: 'Cardapio_Sem16.eml', icon: '☕', meta: 'V-Mail · Copa', open: () => wm.launchApp('vmail', { folder: 'rh-corporativo', mailId: 'noise-refeitorio', recreate: true }) }
  );
}
