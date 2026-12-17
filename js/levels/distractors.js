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
      {
        id: 'noise-vacinacao',
        sender: 'Ambulatório Corporativo <saude@vancebiotech.corp>',
        subject: 'Campanha de Vacinação contra Gripe 2026 — Agendamento',
        date: '14/04 08:30',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Campanha de Vacinação contra Gripe 2026 — Agendamento</div>
              <div class="vmail-headers"><span>De: Ambulatório Corporativo &lt;saude@vancebiotech.corp&gt;</span><span>Data: 14/04 08:30</span></div>
            </div>
            <div class="vmail-body">Olá a todos,

A campanha anual de vacinação tetravalente acontece nos dias 22 e 23 de abril, das 09h às 16h, na sala 104 do térreo.

Basta apresentar o crachá funcional. Não há necessidade de jejum.</div>
          `;
        },
      },
      {
        id: 'noise-aniversariantes',
        sender: 'Comunicação Interna <endomkt@vancebiotech.corp>',
        subject: '🎉 Aniversariantes de Abril — Bolo na Copa às 15h!',
        date: '15/04 10:05',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">🎉 Aniversariantes de Abril — Bolo na Copa às 15h!</div>
              <div class="vmail-headers"><span>De: Comunicação Interna &lt;endomkt@vancebiotech.corp&gt;</span><span>Data: 15/04 10:05</span></div>
            </div>
            <div class="vmail-body">Parabéns aos aniversariantes do mês:
• Patrícia Lemos (Financeiro) — 04/04
• Gustavo Nogueira (Logística) — 11/04
• Sônia Tavares (Recepção) — 19/04
• Henrique Prado (Manutenção) — 27/04

Venham celebrar na copa do 2º andar!</div>
          `;
        },
      },
      {
        id: 'noise-ponto-eletronico',
        sender: 'Departamento Pessoal <dp@vancebiotech.corp>',
        subject: 'Lembrete: Fechamento de Folha de Ponto — Dia 20',
        date: '16/04 13:50',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Lembrete: Fechamento de Folha de Ponto — Dia 20</div>
              <div class="vmail-headers"><span>De: Departamento Pessoal &lt;dp@vancebiotech.corp&gt;</span><span>Data: 16/04 13:50</span></div>
            </div>
            <div class="vmail-body">Prezados,

Solicitamos que regularizem eventuais marcações pendentes ou atestados médicos no portal do colaborador até sexta-feira às 18h para não atrasar o fechamento da folha.</div>
          `;
        },
      },
      {
        id: 'noise-odonto',
        sender: 'Benefícios RH <beneficios@vancebiotech.corp>',
        subject: 'Pesquisa de Satisfação — Plano Odontológico',
        date: '13/04 17:12',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Pesquisa de Satisfação — Plano Odontológico</div>
              <div class="vmail-headers"><span>De: Benefícios RH &lt;beneficios@vancebiotech.corp&gt;</span><span>Data: 13/04 17:12</span></div>
            </div>
            <div class="vmail-body">Queremos ouvir sua opinião sobre a rede credenciada atual do plano odontológico. A pesquisa leva menos de 2 minutos e fica aberta até o fim do mês.</div>
          `;
        },
      },
    ],
  });

  engine.appExtensions.mailFolders.push({
    id: 'adm-compras',
    label: 'Adm & Predial',
    mails: [
      {
        id: 'noise-dedetizacao',
        sender: 'Administração Predial <predial@vancebiotech.corp>',
        subject: 'Aviso: Dedetização no Estacionamento G2 — Sábado',
        date: '17/04 09:40',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Aviso: Dedetização no Estacionamento G2 — Sábado</div>
              <div class="vmail-headers"><span>De: Administração Predial &lt;predial@vancebiotech.corp&gt;</span><span>Data: 17/04 09:40</span></div>
            </div>
            <div class="vmail-body">Informamos que o piso G2 ficará interditado neste sábado das 07h às 13h para dedetização preventiva. Veículos devem ser estacionados no G1.</div>
          `;
        },
      },
      {
        id: 'noise-agua-galoes',
        sender: 'Compras & Suprimentos <compras@vancebiotech.corp>',
        subject: 'NF #88312 — Entrega de 40 Galões de Água Mineral',
        date: '16/04 15:20',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">NF #88312 — Entrega de 40 Galões de Água Mineral</div>
              <div class="vmail-headers"><span>De: Compras &amp; Suprimentos &lt;compras@vancebiotech.corp&gt;</span><span>Data: 16/04 15:20</span></div>
            </div>
            <div class="vmail-body">Confirmamos o recebimento de 40 galões de 20L na doca principal. Os bebedouros dos corredores administrativos já foram reabastecidos.</div>
          `;
        },
      },
      {
        id: 'noise-elevador-norte',
        sender: 'Manutenção Predial <manutencao@vancebiotech.corp>',
        subject: 'Torre Norte — Revisão de Cabos do Elevador Social 02',
        date: '15/04 11:08',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Torre Norte — Revisão de Cabos do Elevador Social 02</div>
              <div class="vmail-headers"><span>De: Manutenção Predial &lt;manutencao@vancebiotech.corp&gt;</span><span>Data: 15/04 11:08</span></div>
            </div>
            <div class="vmail-body">O elevador social 02 da Torre Norte (andares 1 a 8) passou por lubrificação de rotina e já está operando normalmente.</div>
          `;
        },
      },
      {
        id: 'noise-guardachuva',
        sender: 'Recepção Térreo <recepcao@vancebiotech.corp>',
        subject: 'Achados e Perdidos — Guarda-chuva azul e garrafa térmica',
        date: '18/04 16:45',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Achados e Perdidos — Guarda-chuva azul e garrafa térmica</div>
              <div class="vmail-headers"><span>De: Recepção Térreo &lt;recepcao@vancebiotech.corp&gt;</span><span>Data: 18/04 16:45</span></div>
            </div>
            <div class="vmail-body">Foram encontrados próximo à catraca principal um guarda-chuva dobrável azul-marinho e uma garrafa térmica inox. Podem ser retirados no balcão da recepção.</div>
          `;
        },
      },
      {
        id: 'noise-ergonomia',
        sender: 'CIPA Vance <cipa@vancebiotech.corp>',
        subject: 'Treinamento Rápido de Ergonomia — Ginástica Laboral',
        date: '12/04 14:00',
        render(readerEl) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">Treinamento Rápido de Ergonomia — Ginástica Laboral</div>
              <div class="vmail-headers"><span>De: CIPA Vance &lt;cipa@vancebiotech.corp&gt;</span><span>Data: 12/04 14:00</span></div>
            </div>
            <div class="vmail-body">Lembramos que às terças e quintas, às 10h30, temos 15 minutos de alongamento guiado no auditório do térreo. Participe!</div>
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
    },
    {
      id: 'cafeteria-copa',
      label: '# cafeteria-e-copa',
      title: '# cafeteria-e-copa — Copa & Café',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Juliana (Financeiro)</span><span class="chat-time">18/04 08:50</span></div>
            <div class="chat-text">Pessoal, quem deixou uma marmita de vidro sem tampa na prateleira de cima da geladeira? Vai ser limpa na sexta!</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">André (Compras)</span><span class="chat-time">18/04 09:04</span></div>
            <div class="chat-text">Acho que é do pessoal do turno da madrugada. Vou avisar no grupo deles.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Camila (RH)</span><span class="chat-time">18/04 14:15</span></div>
            <div class="chat-text">Acabou o adoçante líquido da copa do 2º andar, sobrou só sachê de açúcar.</div>
          </div>
        `;
      },
    },
    {
      id: 'estacionamento-g2',
      label: '# estacionamento-g2',
      title: '# estacionamento-g2 — Garagem',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Portaria Garagem</span><span class="chat-time">17/04 11:20</span></div>
            <div class="chat-text">Proprietário do Civic prata estacionado na vaga 42: o farol baixo ficou aceso!</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Marcelo (TI)</span><span class="chat-time">17/04 11:24</span></div>
            <div class="chat-text">Opa, é o meu! Descendo agora, valeu pelo aviso!</div>
          </div>
        `;
      },
    },
    {
      id: 'ti-suporte-geral',
      label: '# ti-suporte-geral',
      title: '# ti-suporte-geral — Helpdesk Comum',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Patrícia (Financeiro)</span><span class="chat-time">18/04 10:12</span></div>
            <div class="chat-text">Meu mouse sem fio parou de responder, alguém tem pilha AA sobrando no TI?</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Rafael (Suporte)</span><span class="chat-time">18/04 10:18</span></div>
            <div class="chat-text">Pode passar aqui na bancada 3 que eu te dou um par novo.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Renato (Clínica)</span><span class="chat-time">18/04 16:02</span></div>
            <div class="chat-text">O Wi-Fi de visitantes do térreo tá lento hoje ou é só no meu celular?</div>
          </div>
        `;
      },
    },
    {
      id: 'clube-leitura',
      label: '# clube-leitura',
      title: '# clube-leitura — Livros & Séries',
      render(box) {
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Beatriz (Recepção)</span><span class="chat-time">16/04 12:40</span></div>
            <div class="chat-text">Alguém já terminou o livro deste mês? Vou adiar o debate da quinta pra semana que vem.</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Diego (Logística)</span><span class="chat-time">16/04 12:55</span></div>
            <div class="chat-text">Ainda estou no capítulo 6, agradeço o adiamento haha</div>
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
    },
    {
      id: 'ata-cipa-marco',
      label: 'Ata_CIPA_Marco.pdf',
      pathName: 'Ata_CIPA_Marco.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Ata_CIPA_Marco.pdf — Reunião Ordinária</div></div>
            <span class="vdoc-doc-stamp">CIPA</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">Pauta 01: Troca das fitas antiderrapantes na escada do bloco administrativo.
Pauta 02: Recarga anual dos extintores CO2 do térreo prevista para junho.
Pauta 03: Compra de 15 apoios ergonômicos de pulso para o financeiro.
Encerramento sem ocorrências de acidente de trabalho no trimestre.</div>
        `;
      },
    },
    {
      id: 'politica-estacionamento',
      label: 'Politica_Estacionamento.doc',
      pathName: 'Politica_Estacionamento.doc',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Politica_Estacionamento.doc — Garagens G1 e G2</div></div>
            <span class="vdoc-doc-stamp">PREDIAL</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">• Velocidade máxima interna: 15 km/h.
• Vagas de visitantes são exclusivas do piso G1 (setor amarelo).
• Proibido pernoitar veículos sem autorização prévia da portaria.</div>
        `;
      },
    },
    {
      id: 'checklist-copa',
      label: 'Checklist_Limpeza_Copa.txt',
      pathName: 'Checklist_Limpeza_Copa.txt',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Checklist_Limpeza_Copa.txt — Rotina Diária</div></div>
            <span class="vdoc-doc-stamp">COPA</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">[x] Higienizar micro-ondas (08:00 / 15:00)
[x] Repor copos biodegradáveis e guardanapos
[x] Descartar alimentos sem etiqueta às sextas 18:00
[ ] Aguardando técnico para válvula de vapor da cafeteira</div>
        `;
      },
    },
    {
      id: 'orcamento-cafeteira',
      label: 'Orcamento_Cafeteira_2026.csv',
      pathName: 'Orcamento_Cafeteira_2026.csv',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Orcamento_Cafeteira_2026.csv — Cotações</div></div>
            <span class="vdoc-doc-stamp">COMPRAS</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">FORNECEDOR,MODELO,VALOR_BRL,PRAZO
EspressoSul,ProBar 3000,4890.00,10 dias
CafeCorp,Vending Slim,5420.00,5 dias
AromaTech,Compact Dual,4350.00,15 dias</div>
        `;
      },
    },
    {
      id: 'regulamento-ferias',
      label: 'Regulamento_Ferias.pdf',
      pathName: 'Regulamento_Ferias.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Regulamento_Ferias.pdf — Diretrizes RH</div></div>
            <span class="vdoc-doc-stamp">RH</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">O fracionamento de férias pode ser feito em até 3 períodos, sendo que um deles não poderá ser inferior a 14 dias corridos e os demais não poderão ser inferiores a 5 dias corridos.</div>
        `;
      },
    },
    {
      id: 'ramais-internos',
      label: 'Ramais_Internos.txt',
      pathName: 'Ramais_Internos.txt',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Ramais_Internos.txt — Lista Telefônica</div></div>
            <span class="vdoc-doc-stamp">RAMAIS</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">100 — Recepção Principal
104 — Ambulatório
204 — Coordenação de Turnos
215 — Almoxarifado Nível -2
302 — Helpdesk TI (Impressoras e Rede)
410 — Copa / Refeitório</div>
        `;
      },
    },
    {
      id: 'manual-ergonomia',
      label: 'Manual_Ergonomia.pdf',
      pathName: 'Manual_Ergonomia.pdf',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Manual_Ergonomia.pdf — Postura em Estações</div></div>
            <span class="vdoc-doc-stamp">SAÚDE</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">Ajuste o topo do monitor na linha dos olhos, mantenha os pés apoiados no chão e faça pausas de 5 minutos a cada hora para alongamento cervical e de punhos.</div>
        `;
      },
    },
    {
      id: 'consumo-agua',
      label: 'Relatorio_Consumo_Agua.csv',
      pathName: 'Relatorio_Consumo_Agua.csv',
      render(paper) {
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div><div class="vdoc-doc-title">Relatorio_Consumo_Agua.csv — Prédio Administrativo</div></div>
            <span class="vdoc-doc-stamp">PREDIAL</span>
          </div>
          <div class="log-viewer-box" style="white-space:pre-wrap; line-height:1.7;">MES,GALOES_20L,CUSTO_TOTAL
Janeiro,118,1770.00
Fevereiro,112,1680.00
Marco,124,1860.00
Abril (parcial),80,1200.00</div>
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
    { name: 'Ata_CIPA_Marco.pdf', icon: '📄', meta: 'V-Docs · CIPA', open: () => wm.launchApp('vdocs', { docId: 'ata-cipa-marco', recreate: true }) },
    { name: 'Politica_Estacionamento.doc', icon: '🚗', meta: 'V-Docs · Predial', open: () => wm.launchApp('vdocs', { docId: 'politica-estacionamento', recreate: true }) },
    { name: 'Checklist_Limpeza_Copa.txt', icon: '🧹', meta: 'V-Docs · Copa', open: () => wm.launchApp('vdocs', { docId: 'checklist-copa', recreate: true }) },
    { name: 'Orcamento_Cafeteira_2026.csv', icon: '☕', meta: 'V-Docs · Compras', open: () => wm.launchApp('vdocs', { docId: 'orcamento-cafeteira', recreate: true }) },
    { name: 'Regulamento_Ferias.pdf', icon: '📘', meta: 'V-Docs · RH', open: () => wm.launchApp('vdocs', { docId: 'regulamento-ferias', recreate: true }) },
    { name: 'Ramais_Internos.txt', icon: '☎', meta: 'V-Docs · Ramais', open: () => wm.launchApp('vdocs', { docId: 'ramais-internos', recreate: true }) },
    { name: 'Manual_Ergonomia.pdf', icon: '🪑', meta: 'V-Docs · Saúde', open: () => wm.launchApp('vdocs', { docId: 'manual-ergonomia', recreate: true }) },
    { name: 'Relatorio_Consumo_Agua.csv', icon: '💧', meta: 'V-Docs · Predial', open: () => wm.launchApp('vdocs', { docId: 'consumo-agua', recreate: true }) },
    { name: 'RH_Biometria.eml', icon: '✉', meta: 'V-Mail · RH', open: () => wm.launchApp('vmail', { folder: 'rh-corporativo', mailId: 'noise-rh-biometria', recreate: true }) },
    { name: 'Cardapio_Sem16.eml', icon: '☕', meta: 'V-Mail · Copa', open: () => wm.launchApp('vmail', { folder: 'rh-corporativo', mailId: 'noise-refeitorio', recreate: true }) },
    { name: 'Campanha_Vacinacao.eml', icon: '✉', meta: 'V-Mail · Saúde', open: () => wm.launchApp('vmail', { folder: 'rh-corporativo', mailId: 'noise-vacinacao', recreate: true }) },
    { name: 'Dedetizacao_G2.eml', icon: '✉', meta: 'V-Mail · Predial', open: () => wm.launchApp('vmail', { folder: 'adm-compras', mailId: 'noise-dedetizacao', recreate: true }) },
    { name: 'Achados_Perdidos.eml', icon: '✉', meta: 'V-Mail · Recepção', open: () => wm.launchApp('vmail', { folder: 'adm-compras', mailId: 'noise-guardachuva', recreate: true }) }
  );
}
