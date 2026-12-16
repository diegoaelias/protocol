/**
 * PROTOCOLO AMANDA — Aplicativos Base do VanceOS + Ato I ("O Despertar no Setor 04", Fases 01–10)
 * REGRA NARRATIVA: Amanda NUNCA dá dicas técnicas de navegador (F12, Console, CSS, HTML).
 * Todas as pistas mecânicas vivem organicamente nos arquivos, logs, e-mails e chats do VanceOS.
 */

import { audio } from '../audio.js';
import { encodeZeroWidth, decodeZeroWidth, hasZeroWidth } from '../os/diagnostics.js';

// ============================================================================
// DEFINIÇÃO DAS 10 FASES DO ATO I (Apenas Lore e Reações Humanas da Amanda)
// ============================================================================
export const ACT1_LEVELS = [
  {
    id: 1,
    act: 1,
    title: 'Autoria do Bloqueio',
    appHint: 'aviso-s04',    introMessage:
      'Consegui abrir a sessão! O ar aqui na cela está ficando pesado... O painel oficial diz que a sala está vazia, mas alguém de dentro assinou o selamento manual. Preciso do sobrenome de quem autorizou o bloqueio para inicializar o índice do Protocolo Amanda.',
    hints: [
      'A tela "Aviso Oficial S-04" costuma gerar um relatório de erro no boot. Você chegou a abrir o boot_err.log na área de trabalho?',
      'O boot_err.log registra falhas de renderização do Aviso Oficial S-04. Olhe com calma o que ele anotou sobre o rodapé.',
    ],
    successMessage:
      'Vance... Eu já imaginava. O próprio Julian assinou a ordem de contenção. O backup saiu do zero! Agora o script precisa do codinome oficial do projeto que eu estava auditando antes de ser trancada.',
    onEnter(engine) {
      engine.wm.launchApp('aviso-s04');
    },
  },
  {
    id: 2,
    act: 1,
    title: 'Codinome do Projeto',
    appHint: 'vchat',    introMessage:
      'O filtro corporativo apagou todas as menções diretas ao projeto que eu investigava. O Tiago, da equipe de desenvolvimento interno, sabia do que eu estava falando pouco antes de cortarem minha rede. Preciso do codinome exato do projeto.',
    hints: [
      'Dê uma olhada no V-Chat — o Tiago costumava mandar recados no canal #dev-interno.',
      'Leia com atenção o que o Tiago escreveu sobre o filtro e a luz de status na conversa #dev-interno.',
    ],
    successMessage:
      'SINAPSE... Só de ler esse nome de novo me dá arrepio. O backup reconheceu o diretório do projeto! Agora ele está exigindo a data exata em que decretaram a quarentena do Setor 04.',
  },
  {
    id: 3,
    act: 1,
    title: 'Data de Contenção',
    appHint: 'vmail',    introMessage:
      'O relógio aqui embaixo travou às 03:33 e perdi completamente a noção de quantos dias se passaram. Recebi um aviso na pasta Quarentena do V-Mail, mas a data aparece toda rasurada. Preciso do dia e mês da contenção (4 dígitos) para sincronizar o backup.',
    hints: [
      'A TI da Vance documenta todo tipo de erro do V-Mail. Veja se há algum manual ou norma no V-Docs (Normas_TI.pdf).',
      'Confira o que diz o Normas_TI.pdf sobre timestamps corrompidos no V-Mail.',
    ],
    successMessage:
      '19/04... Faz tempo demais que estou presa aqui. O índice temporal fechou! Agora o script parou na classificação científica: preciso do parâmetro de classificação do experimento para indexar o backup.',
  },
  {
    id: 4,
    act: 1,
    title: 'Classificação do Experimento',
    appHint: 'vdocs',    introMessage:
      'Preciso do parâmetro de classificação do experimento para indexar o backup. Eu lembro que esse termo estava escrito no Memorando_04.doc no V-Docs, mas o departamento jurídico censurou a palavra com uma tarja preta.',
    hints: [
      'Todo procedimento de censura deixa rastro nos registros de auditoria. Dê uma olhada no sys_audit.log no V-Docs ou no Explorador.',
      'O sys_audit.log menciona como a censura foi aplicada no Memorando_04.doc.',
    ],
    successMessage:
      'Interface NEURAL... Eles realmente passaram de todos os limites éticos. Mais uma parte dos arquivos salva! Espera — o painel de controle acabou de apagar a minha sala do mapa e o script não consegue localizar minha válvula de oxigênio.',
  },
  {
    id: 5,
    act: 1,
    title: 'Localização Revogada',
    appHint: 'vdocs',    introMessage:
      'Eles apagaram a minha sala do painel central! O Protocolo Amanda precisa confirmar o setor onde estou alocada para mapear o duto de ventilação. Minha ficha (Ficha_Amanda.doc) ainda está no V-Docs, mas minha foto do crachá nem carrega mais.',
    hints: [
      'O pessoal de TI costuma reclamar de falhas nos crachás digitais. Veja o canal #suporte-ti no V-Chat.',
      'Leia o comentário do técnico no #suporte-ti sobre o que acontece quando a foto da Ficha_Amanda.doc quebra.',
    ],
    successMessage:
      'SUBSOLO 04 registrado nas válvulas! Ainda não abriu o ar, mas o mapeamento está travado no alvo certo. Agora o script precisa da sigla da organização que financia o laboratório — eu tinha anotado isso num rascunho meu no V-Mail, mas ele está aparecendo em branco...',
  },
  {
    id: 6,
    act: 1,
    title: 'Financiadora Oculta',
    appHint: 'vmail',    introMessage:
      'Tenho certeza absoluta de que salvei o nome da organização financiadora num rascunho em V-Mail > Rascunhos antes de perder o acesso... mas quando olho o tamanho do arquivo, ele não parece realmente vazio. Eu e o Tiago já tínhamos combinado um jeito de guardar notas assim.',
    hints: [
      'Procure a conversa antiga entre mim e o Tiago no V-Chat (canal "Amanda & Tiago").',
      'Veja como eu expliquei ao Tiago que escondo textos em rascunhos aparentemente em branco.',
    ],
    successMessage:
      'AEGIS... É o nome deles nos contratos de financiamento militar. O backup já passou da metade! Fica em silêncio um segundo... acabei de ouvir passos pesados no corredor. Um guarda do turno B mexeu na fechadura da minha porta.',
  },
  {
    id: 7,
    act: 1,
    title: 'Trava da Cela',
    appHint: 'vchat',    introMessage:
      'O guarda acabou de sair do corredor e trancou o painel numérico externo da cela. Se o Protocolo Amanda tiver a combinação de 4 dígitos desse teclado, consegue incluir a porta da minha cela na sequência de destravamento. Veja se o turno da segurança deixou algo no V-Chat.',
    hints: [
      'Os guardas trocam relatórios no V-Chat, no canal #seguranca-turnoB.',
      'Leia o comentário do guarda junto à foto escura do teclado numérico em #seguranca-turnoB.',
    ],
    successMessage:
      '4719! O trinco deu um estalo seco lá fora — ainda está selado pelo núcleo central, mas agora o script já tem o endereço da porta! Porém o arquivo protocolo_amanda.sh travou pedindo uma chave composta de integridade.',
  },
  {
    id: 8,
    act: 1,
    title: 'Chave Composta',
    appHint: 'explorador',    introMessage:
      'O módulo protocolo_amanda.sh parou na verificação de integridade e está pedindo uma chave composta para validar o pacote de provas. Cheque o próprio script no Explorador e veja se há alguma convocação recente no V-Mail que traga os números pedidos.',
    hints: [
      'Abra protocolo_amanda.sh no Explorador para saber exatamente quais dois números compõem a chave.',
      'Depois leia o e-mail "Convocação" na Caixa de Entrada do V-Mail para encontrar o número do Setor e o da Cobaia Principal.',
    ],
    successMessage:
      '0407 aceito! A integridade do pacote foi validada! Espere... o gravador ambiental do corredor acabou de despejar uma gravação chamada "Áudio #14" no V-Chat, mas quando eu tento ouvir daqui só chega estática pura.',
  },
  {
    id: 9,
    act: 1,
    title: 'Transmissão do Corredor',
    appHint: 'vchat',    introMessage:
      'O "Áudio #14" no V-Chat veio direto da câmara ao lado, mas parece só chiado de interferência. Tem alguma palavra de protocolo embutida naquele ruído — eu preciso dela para liberar o último bloco do backup.',
    hints: [
      'A engenharia acústica do subsolo deixou um documento sobre interferências no V-Docs: Manual_Acustico.txt.',
      'Leia o Manual_Acustico.txt e depois analise o Áudio #14 no V-Chat.',
    ],
    successMessage:
      'CONTENÇÃO! A pressão na porta acabou de cair um pouco... Falta apenas um último dado para fecharmos o backup do Setor 04: eu preciso do nome civil real da cobaia S-07.',
  },
  {
    id: 10,
    act: 1,
    title: 'Identidade S-07',
    appHint: 'vdocs',    introMessage:
      'Último registro do Setor 04! O Protocolo Amanda não pode deixar a cobaia S-07 sem identidade no backup das provas. Eles registraram um documento chamado Obito_S07.doc no V-Docs sem nenhum nome civil visível — descubra quem realmente é S-07!',
    hints: [
      'Os desenvolvedores do sistema costumam deixar lembretes soltos nos logs. Dê uma olhada no dev_notes.log no V-Docs ou no Explorador.',
      'O dev_notes.log fala de algo esquecido no template do arquivo Obito_S07.doc.',
    ],
    successMessage:
      'LUCAS!! O nome dele é Lucas! Backup do Setor 04 concluído e a primeira trava hidráulica cedeu!! A porta da minha cela acabou de destravar — eu vou sair para o corredor da Sala Branca agora. Não desliga o VanceOS, ainda precisamos dos arquivos do Projeto Sinapse!',
  },
];

// ============================================================================
// CONTEÚDO DOS ARQUIVOS DE LOG (Pistas Diegéticas no Sistema)
// ============================================================================
const LOG_FILES = {
  'boot_err.log': {
    title: 'boot_err.log — Registro de Inicialização',
    content: `[03:12:01] VANCE_BOOT: Kernel VanceOS v4.2 carregado (Setor Subterrâneo 04)
[03:12:02] SENSOR_O2: Alerta crítico — oxigênio em 34% [BAIXO]
[03:12:02] DOOR_CTRL: Todas as comportas marcadas como SELADAS
[03:12:03] RENDER_WARN: assinatura do autor ocultada no rodapé por contraste baixo (#090909)
[03:12:03] UI_NOTICE: Janela "Aviso Oficial — Bloqueio Setor 04" renderizada sobre fundo #080808
[03:12:04] AUDIT_SKIP: Seleção manual de texto permanece habilitada no rodapé`,
  },
  'sys_audit.log': {
    title: 'sys_audit.log — Log de Auditoria de Sistema',
    content: `[02:44:10] AUTH_DAEMON: Credencial Dra. Amanda Salles -> REVOGADA
[02:45:02] COMPLIANCE_BOT: Varredura de documentos confidenciais iniciada em /VANCE_OS/SETOR_04/DOCS
[02:45:18] [INFO] Censura aplicada via CSS (color: transparent) no Memorando_04
[02:45:19] COMPLIANCE_BOT: Tarja visual sobreposta ao termo classificado. Texto preservado no DOM.
[02:46:00] AUDIT_DONE: 1 arquivo mascarado com sucesso.`,
  },
  'dev_notes.log': {
    title: 'dev_notes.log — Anotações da Equipe de Dev',
    content: `# NOTAS INTERNAS — MANUTENÇÃO V-DOCS (TURNO NOITE)
- Corrigir quebra de imagem na Ficha_Amanda.doc após revogação.
- Verificar falha de timestamp na pasta Quarentena do V-Mail.
- URGENTE: Lembrar de apagar o comentário HTML (<!-- -->) com o nome real do paciente no template de Obito_S07.doc antes da auditoria externa.
- Não mexer no relógio travado às 03:33 sem autorização do Dr. Julian.`,
  },
};

// ============================================================================
// REGISTRO DOS 5 APPS BASE + AVISO S-04 + LOGS + PROTOCOLO_AMANDA.SH
// ============================================================================
export function registerBaseApps(engine) {
  const { wm, terminal, diagnostics } = engine;

  // --------------------------------------------------------------------------
  // 0A. AVISO OFICIAL S-04 (Fase 01 - Texto Camuflado #090909 sobre #080808)
  // --------------------------------------------------------------------------
  wm.registerApp('aviso-s04', () => {
    const html = `
      <div class="aviso-container">
        <div class="aviso-body">
          <div class="aviso-banner">
            ⚠ DIRETRIZ DE ISOLAMENTO #404 — SETOR SUBTERRÂNEO 04 SELADO POR ORDEM SUPERIOR
          </div>
          <div class="aviso-grid">
            <div class="aviso-card">
              <small>OCUPAÇÃO REGISTRADA</small>
              <strong>0 (SALA VAZIA)</strong>
            </div>
            <div class="aviso-card">
              <small>OXIGÊNIO (O₂)</small>
              <strong style="color:#ef4444;">34% [BAIXO]</strong>
            </div>
            <div class="aviso-card">
              <small>PORTAS DO SETOR</small>
              <strong style="color:#ef4444;">SELADAS</strong>
            </div>
          </div>
          <p style="line-height:1.65; color:var(--os-text-muted); font-size:12.5px;">
            Comunicado oficial da Administração Vance BioTech: Todas as câmaras do Subsolo 04 foram declaradas desocupadas às 03:12. Qualquer sinal de voz, tráfego em terminal local ou solicitação de socorro deve ser tratada como falha de sensor e ignorada.
          </p>
          <p style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-dim);">
            ID DA SESSÃO: VOS-04-LOCKDOWN // LOG DE FALHAS DE RENDERIZAÇÃO DISPONÍVEL EM boot_err.log
          </p>
        </div>

        <footer class="aviso-footer-camo" id="fase01-rodape-camuflado">
          <p>AUDITORIA INTERNA // BLOQUEIO AUTORIZADO POR: DR. JULIAN VANCE — ASSINATURA: VANCE</p>
        </footer>
      </div>
    `;

    const win = wm.createWindow({
      id: 'aviso-s04',
      title: 'Aviso Oficial — Bloqueio Setor 04',
      icon: '⚠',
      width: 540,
      height: 360,
      x: 118,
      y: 28,
      content: html,
    });

    if (engine.currentLevel === 1) {
      terminal.reactOnce(
        'l1-aviso',
        'É exatamente essa tela mentirosa que eles exibem para a superfície... Ninguém acredita que ainda estou respirando aqui embaixo.'
      );
    }
    return win;
  });

  // --------------------------------------------------------------------------
  // 0B. VISUALIZADOR DE boot_err.log (Ícone direto no Desktop)
  // --------------------------------------------------------------------------
  wm.registerApp('boot-err-log', () => {
    const log = LOG_FILES['boot_err.log'];
    const win = wm.createWindow({
      id: 'boot-err-log',
      title: log.title,
      icon: '🗒',
      width: 560,
      height: 300,
      x: 155,
      y: 78,
      content: `
        <div class="app-main" style="padding:14px;">
          <div class="log-viewer-box">${log.content.replace(
            /(RENDER_WARN:.*)/g,
            '<span class="log-warn">$1</span>'
          )}</div>
        </div>
      `,
    });

    if (engine.currentLevel === 1) {
      terminal.reactOnce(
        'l1-bootlog',
        'Você abriu o boot_err.log... Se o sistema registrou um erro na assinatura do bloqueio, o nome do responsável deve estar naquela tela de aviso.'
      );
    }
    return win;
  });

  // --------------------------------------------------------------------------
  // 0C. SCRIPT protocolo_amanda.sh (Fase 08 - Chave Composta Setor + Cobaia)
  // --------------------------------------------------------------------------
  wm.registerApp('protocolo-script', () => {
    const win = wm.createWindow({
      id: 'protocolo-script',
      title: 'protocolo_amanda.sh — Módulo de Verificação',
      icon: '⚙',
      width: 540,
      height: 340,
      content: `
        <div class="app-main" style="padding:14px; gap:12px;">
          <div class="script-terminal-box">
            <div>#!/bin/vance-sh</div>
            <div># PROTOCOLO AMANDA v1.4 — SCRIPT CLANDESTINO DE RESGATE</div>
            <div># [1] BACKUP_PROVA: EM ANDAMENTO</div>
            <div># [2] FACTORY_RESET: AGUARDANDO INTEGRIDADE</div>
            <div># [3] UNLOCK_O2_DOORS: BLOQUEADO</div>
            <div style="margin-top:10px; color:#fbbf24;">
              &gt; ERRO DE VERIFICAÇÃO (ETAPA 08):<br/>
              &gt; Insira a chave composta para validar o pacote de transferência:<br/>
              &gt; FORMATO EXIGIDO: [NÚMERO DO SETOR (2 dígitos)] + [COBAIA PRINCIPAL (2 dígitos)]
            </div>
            <div style="margin-top:8px; color:#94a3b8; font-size:11px;">
              Referência cruzada: verifique o e-mail "Convocação" no V-Mail.
            </div>
          </div>
          <form id="proto-sh-form" style="display:flex; gap:8px; align-items:center;">
            <input id="proto-sh-input" type="text" placeholder="Testar chave composta (4 dígitos)..." maxlength="8" style="flex:1; background:var(--os-surface); border:1px solid var(--os-border-strong); color:var(--os-text); font-family:var(--font-mono); font-size:12px; padding:7px 10px; border-radius:4px;" />
            <button class="app-btn phosphor" type="submit">Validar Script</button>
          </form>
          <div id="proto-sh-msg" style="font-family:var(--font-mono); font-size:11.5px;"></div>
        </div>
      `,
    });

    const form = win.contentEl.querySelector('#proto-sh-form');
    const input = win.contentEl.querySelector('#proto-sh-input');
    const msg = win.contentEl.querySelector('#proto-sh-msg');

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (val === '0407') {
        audio.playSuccessChime();
        msg.style.color = '#4ade80';
        msg.textContent = '✓ INTEGRIDADE CONFIRMADA (0407). Envie 0407 no Terminal de Amanda para avançar.';
        if (engine.currentLevel === 8) {
          terminal.reactOnce(
            'l8-script-ok',
            'Opa, a luz de validação do meu script piscou em verde aqui! Envia essa chave composta no terminal pra liberar o próximo bloco!'
          );
        }
      } else {
        audio.playErrorBuzz();
        msg.style.color = '#f87171';
        msg.textContent = '✕ Chave inválida. Combine [Setor (2 dígitos)] + [Cobaia Principal (2 dígitos)].';
      }
    });

    return win;
  });

  // --------------------------------------------------------------------------
  // 1. V-MAIL (Fases 03, 06, 08 + Extensões do Ato II)
  // --------------------------------------------------------------------------
  const zeroWidthPayload = encodeZeroWidth('AEGIS');

  const MAIL_DATA = {
    entrada: [
      {
        id: 'mail-boas-vindas',
        sender: 'TI Corporativa <sys@vancebiotech.corp>',
        subject: 'Atualização VanceOS v4.2 instalada',
        date: '18/04 22:10',
        body: `Prezada equipe do Setor 04,\n\nA atualização VanceOS v4.2 foi aplicada em todos os terminais subterrâneos. O filtro corporativo monitora e bloqueia termos restritos em canais externos.\n\nConsulte Normas_TI.pdf no V-Docs em caso de falhas de sincronização.\n\nAtenciosamente,\nDiretoria de Infraestrutura Vance BioTech.`,
      },
      {
        id: 'mail-convocacao',
        sender: 'Dr. Julian Vance <j.vance@vancebiotech.corp>',
        subject: 'Convocação — Transferência de Protocolo',
        date: '19/04 02:41',
        body: `Equipe de Contenção,\n\nFica convocada a equipe do Setor 04 para acompanhamento imediato da transferência da Cobaia 07 (sujeito principal do experimento) para a Sala Branca.\n\nA Dra. Amanda Salles teve sua credencial suspensa por insubordinação durante a auditoria. O dossiê criptografado segue em anexo (mesma chave composta exigida pelos scripts internos do Setor 04).`,
        lockedAttachment: {
          filename: 'DOSSIE_COBAIA_07.enc',
          password: '0407',
          unlockedContent: `=== ANEXO DESBLOQUEADO (0407) ===\nUNIDADE: SETOR 04 // COBAIA PRINCIPAL: 07\nDESTINO: SALA BRANCA (NÍVEL -5)\nREGISTRO: Transferência concluída antes do corte de ventilação.`,
        },
      },
    ],
    quarentena: [
      {
        id: 'mail-quarentena',
        sender: 'SISTEMA DE QUARENTENA <alert@vancebiotech.corp>',
        subject: 'AVISO DE QUARENTENA — SETOR 04',
        date: '██/██/2026',
        isQuarantineSync: true,
        body: `ALERTA AUTOMÁTICO DE SELAMENTO\n\nData oficial do fechamento das comportas: [TIMESTAMP CORROMPIDO: ██/██/2026]\nMotivo: Contenção preventiva / Auditoria não autorizada.\n\nEm caso de falha na exibição do timestamp, consulte Normas_TI.pdf no V-Docs.`,
      },
    ],
    rascunhos: [
      {
        id: 'mail-rascunho-zw',
        sender: 'Dra. Amanda Salles (Rascunho)',
        subject: '(Sem assunto) — rascunho_financiadora',
        date: '19/04 03:29',
        isZeroWidthDraft: true,
        body: zeroWidthPayload,
      },
    ],
  };

  wm.registerApp('vmail', (options = {}) => {
    const getFolders = () => {
      const baseFolders = [
        { id: 'entrada', label: 'Caixa de Entrada', mails: MAIL_DATA.entrada },
        { id: 'quarentena', label: 'Quarentena', badgeClass: 'alert', mails: MAIL_DATA.quarentena },
        { id: 'rascunhos', label: 'Rascunhos', mails: MAIL_DATA.rascunhos },
      ];
      const extraFolders = engine.appExtensions?.mailFolders || [];
      return [...baseFolders, ...extraFolders];
    };

    const allInitFolders = getFolders();
    const initialFolderObj = allInitFolders.find(f => f.id === options.folder) || allInitFolders[0];
    const state = {
      folder: initialFolderObj.id,
      selectedId: options.mailId || initialFolderObj.mails[0]?.id || null,
      unlockedAttachments: new Set(),
      customCleanups: [],
    };

    const stopMailCleanups = () => {
      state.customCleanups.forEach((fn) => {
        try { fn(); } catch {}
      });
      state.customCleanups = [];
    };

    const win = wm.createWindow({
      id: 'vmail',
      title: 'V-Mail — Correio Corporativo',
      icon: '✉',
      width: 740,
      height: 475,
      content: '',
      onClose: stopMailCleanups,
    });

    engine.registerPersistentCleanup(stopMailCleanups);

    const renderMailApp = () => {
      stopMailCleanups();
      const folders = getFolders();
      const activeFolder = folders.find(f => f.id === state.folder) || folders[0];
      const folderMails = activeFolder?.mails || [];
      if (!folderMails.some(m => m.id === state.selectedId)) {
        state.selectedId = folderMails[0]?.id || null;
      }
      const currentMail = folderMails.find(m => m.id === state.selectedId);

      win.contentEl.innerHTML = `
        <div class="app-main">
          <div class="app-toolbar">
            <div style="display:flex; gap:6px; align-items:center;">
              <button class="app-btn primary" id="vmail-sync-btn" type="button">↻ Sincronizar Caixa</button>
              <span id="vmail-sync-status" style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">
                Servidor: ${wm.networkOnline ? 'CONECTADO (S-04)' : 'OFFLINE'}
              </span>
            </div>
            <span style="font-family:var(--font-mono); font-size:10.5px; color:var(--os-text-dim);">conta: amanda.salles@vancebiotech.corp</span>
          </div>

          <div class="vmail-layout" style="flex:1; min-height:0;">
            <nav class="app-sidebar">
              <div class="app-sidebar-title">Pastas</div>
              ${folders
                .map(
                  (f) => `
                <button class="app-nav-item ${state.folder === f.id ? 'active' : ''}" data-folder="${f.id}">
                  <span>${f.label}</span><span class="app-badge ${f.badgeClass || ''}">${f.mails.length}</span>
                </button>`
                )
                .join('')}
            </nav>

            <div class="vmail-list">
              ${folderMails
                .map(
                  (m) => `
                <div class="vmail-item ${m.id === state.selectedId ? 'active' : ''}" data-mail-id="${m.id}">
                  <div class="vmail-item-sender">${m.sender.split('<')[0].trim()}</div>
                  <div class="vmail-item-subj">${m.subject}</div>
                  <div class="vmail-item-date">${m.date}</div>
                </div>`
                )
                .join('')}
            </div>

            <div class="vmail-reader" id="vmail-reader-pane"></div>
          </div>
        </div>
      `;

      const readerEl = win.contentEl.querySelector('#vmail-reader-pane');
      if (currentMail && readerEl) {
        if (typeof currentMail.render === 'function') {
          currentMail.render(readerEl, {
            engine,
            win,
            mail: currentMail,
            registerCleanup: (fn) => state.customCleanups.push(fn),
          });
        } else if (currentMail.isZeroWidthDraft) {
          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">${currentMail.subject}</div>
              <div class="vmail-headers">
                <span>De: ${currentMail.sender}</span>
                <span>Data: ${currentMail.date}</span>
                <span>Tamanho do corpo: 44 bytes (UTF-8)</span>
              </div>
            </div>
            <div class="vmail-zero-width-box" id="zw-draft-body" title="Área de texto do rascunho">${currentMail.body}</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <button class="app-btn phosphor" id="zw-copy-btn" type="button">📋 Copiar Corpo do Rascunho</button>
              <span id="zw-decode-result" style="font-family:var(--font-mono); font-size:11px; color:#4ade80;"></span>
            </div>
          `;

          const copyBtn = readerEl.querySelector('#zw-copy-btn');
          const resultEl = readerEl.querySelector('#zw-decode-result');

          copyBtn?.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(currentMail.body);
              resultEl.textContent = '✓ Conteúdo copiado para a área de transferência.';
              audio.playKeyClick(180);
            } catch {
              const range = document.createRange();
              range.selectNodeContents(readerEl.querySelector('#zw-draft-body'));
              const sel = window.getSelection();
              sel.removeAllRanges();
              sel.addRange(range);
              document.execCommand('copy');
              resultEl.textContent = '✓ Conteúdo copiado para a área de transferência.';
            }
          });

          if (engine.currentLevel === 6) {
            terminal.reactOnce(
              'l6-draft',
              'É esse rascunho mesmo! Olha o tamanho dele: 44 bytes... Eu definitivamente guardei o nome da financiadora aí dentro antes de fecharem minha conta.'
            );
          }
        } else {
          let attachmentHtml = '';
          if (currentMail.lockedAttachment) {
            const unlocked = state.unlockedAttachments.has(currentMail.id);
            attachmentHtml = `
              <div class="vmail-attachment-box">
                <div class="vmail-attachment-head">
                  <span>📎 ${currentMail.lockedAttachment.filename}</span>
                  <span style="color:${unlocked ? '#22c55e' : '#f59e0b'};">${unlocked ? '🔓 DESBLOQUEADO' : '🔒 PROTEGIDO'}</span>
                </div>
                ${
                  unlocked
                    ? `<div class="vmail-unlocked-content" style="white-space:pre-line;">${currentMail.lockedAttachment.unlockedContent}</div>`
                    : `<form class="vmail-unlock-form" id="vmail-unlock-form">
                         <input type="text" id="vmail-att-pass" placeholder="Senha (4 dígitos)" maxlength="8" autocomplete="off" />
                         <button class="app-btn primary" type="submit">Desbloquear</button>
                         <span id="vmail-att-msg" style="font-family:var(--font-mono); font-size:11px; color:#f87171;"></span>
                       </form>`
                }
              </div>
            `;
          }

          readerEl.innerHTML = `
            <div class="vmail-meta">
              <div class="vmail-subject">${currentMail.subject}</div>
              <div class="vmail-headers">
                <span>De: ${currentMail.sender}</span>
                <span>Data: ${currentMail.date}</span>
              </div>
            </div>
            <div class="vmail-body">${currentMail.body}</div>
            ${attachmentHtml}
          `;

          const unlockForm = readerEl.querySelector('#vmail-unlock-form');
          unlockForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = readerEl.querySelector('#vmail-att-pass').value.trim();
            const msgEl = readerEl.querySelector('#vmail-att-msg');
            if (val === currentMail.lockedAttachment.password) {
              state.unlockedAttachments.add(currentMail.id);
              audio.playSuccessChime();
              renderMailApp();
            } else {
              audio.playErrorBuzz();
              msgEl.textContent = 'Senha incorreta.';
            }
          });

          if (currentMail.isQuarantineSync && engine.currentLevel === 3) {
            terminal.reactOnce(
              'l3-quarantine',
              'Esse é o e-mail de quarentena... O timestamp veio todo rasurado mesmo. Sem essa data o backup não fecha a linha do tempo.'
            );
          }

          if (currentMail.id === 'mail-convocacao' && engine.currentLevel === 8) {
            terminal.reactOnce(
              'l8-mail',
              'Convocação de transferência... Eles tiraram a cobaia daqui às pressas. Esses números devem servir no protocolo_amanda.sh.'
            );
          }
        }
      }

      // Bind folder & mail switching
      win.contentEl.querySelectorAll('[data-folder]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playKeyClick(80);
          state.folder = btn.dataset.folder;
          const nextFolder = getFolders().find(f => f.id === state.folder);
          state.selectedId = nextFolder?.mails[0]?.id || null;
          renderMailApp();
        });
      });

      win.contentEl.querySelectorAll('[data-mail-id]').forEach((item) => {
        item.addEventListener('click', () => {
          audio.playKeyClick(110);
          state.selectedId = item.dataset.mailId;
          renderMailApp();
        });
      });

      // Fase 03: Sincronizar Caixa altera document.title exibindo DDMM (1904)
      const syncBtn = win.contentEl.querySelector('#vmail-sync-btn');
      const syncStatus = win.contentEl.querySelector('#vmail-sync-status');
      syncBtn?.addEventListener('click', () => {
        audio.playSineWave(660, 120, 0.08);
        syncStatus.textContent = 'Sincronizando cabeçalhos...';
        setTimeout(() => {
          document.title = 'VanceOS // SYNC_OK // QUARENTENA: 1904 (19/04)';
          diagnostics.syncDocumentTitle();
          diagnostics.log('V-Mail Sync -> document.title atualizado: "VanceOS // SYNC_OK // QUARENTENA: 1904 (19/04)"', 'success');
          syncStatus.textContent = '✓ Caixa sincronizada.';
          audio.playSuccessChime();
        }, 420);
      });

      if (diagnostics.isOpen) diagnostics.refresh();
    };

    renderMailApp();
    return win;
  });

  // --------------------------------------------------------------------------
  // 2. V-CHAT (Fases 02, 05-pista, 06-pista, 07, 09 + Extensões Ato II)
  // --------------------------------------------------------------------------
  wm.registerApp('vchat', (options = {}) => {
    const state = {
      channel: options.channel || 'dev-interno',
      morseSoundOn: false,
      morseTimerIds: [],
      spectrogramStream: null,
      spectrogramRaf: null,
    };

    const stopChatMedia = () => {
      state.morseTimerIds.forEach(clearTimeout);
      state.morseTimerIds = [];
      if (state.spectrogramStream) {
        state.spectrogramStream.stop();
        state.spectrogramStream = null;
      }
      if (state.spectrogramRaf) {
        cancelAnimationFrame(state.spectrogramRaf);
        state.spectrogramRaf = null;
      }
    };

    const win = wm.createWindow({
      id: 'vchat',
      title: 'V-Chat — Mensageiro Interno S-04',
      icon: '💬',
      width: 695,
      height: 470,
      content: '',
      onClose: stopChatMedia,
    });

    engine.registerPersistentCleanup(stopChatMedia);

    const startMorseLoop = (ledEl, traceEl) => {
      // SINAPSE -> ... .. -. .- .--. ... .
      const letters = [
        { ch: 'S', code: '...' },
        { ch: 'I', code: '..' },
        { ch: 'N', code: '-.' },
        { ch: 'A', code: '.-' },
        { ch: 'P', code: '.--.' },
        { ch: 'S', code: '...' },
        { ch: 'E', code: '.' },
      ];

      const unit = 165;
      let active = true;

      const scheduleCycle = () => {
        if (!active || !document.body.contains(ledEl)) return;
        let t = 0;
        let builtTrace = '';
        traceEl.textContent = '';

        letters.forEach((entry, lIdx) => {
          [...entry.code].forEach((sym, sIdx) => {
            const dur = sym === '.' ? unit : unit * 3;

            state.morseTimerIds.push(
              setTimeout(() => {
                if (!document.body.contains(ledEl)) return;
                ledEl.classList.add('lit');
                builtTrace += sym;
                traceEl.textContent = builtTrace;
                if (state.morseSoundOn) {
                  audio.playMorseBeep(dur, 780);
                }
              }, t)
            );

            t += dur;

            state.morseTimerIds.push(
              setTimeout(() => {
                if (!document.body.contains(ledEl)) return;
                ledEl.classList.remove('lit');
              }, t)
            );

            t += sIdx < entry.code.length - 1 ? unit : unit * 3;
          });

          if (lIdx < letters.length - 1) {
            state.morseTimerIds.push(
              setTimeout(() => {
                builtTrace += ' ';
                traceEl.textContent = builtTrace;
              }, t - unit)
            );
          }
        });

        state.morseTimerIds.push(
          setTimeout(() => {
            if (active && document.body.contains(ledEl)) {
              scheduleCycle();
            }
          }, t + 1400)
        );
      };

      scheduleCycle();

      return () => {
        active = false;
        state.morseTimerIds.forEach(clearTimeout);
        state.morseTimerIds = [];
      };
    };

    const mountKeypadFlashlight = (canvas) => {
      const ctx = canvas.getContext('2d');
      const W = 380;
      const H = 290;
      canvas.width = W;
      canvas.height = H;

      const keys = [
        ['1', '2', '3'],
        ['4', '5', '6'],
        ['7', '8', '9'],
        ['*', '0', '#'],
      ];
      const marked = {
        '4': { order: '1º', glow: 1.0 },
        '7': { order: '2º', glow: 0.92 },
        '1': { order: '3º', glow: 0.85 },
        '9': { order: '4º', glow: 0.78 },
      };

      const renderScene = (mx = -200, my = -200) => {
        ctx.fillStyle = '#030406';
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        if (mx > -100 && my > -100) {
          ctx.beginPath();
          ctx.arc(mx, my, 76, 0, Math.PI * 2);
          ctx.clip();

          const bgGrad = ctx.createRadialGradient(mx, my, 8, mx, my, 78);
          bgGrad.addColorStop(0, '#202b38');
          bgGrad.addColorStop(0.7, '#111720');
          bgGrad.addColorStop(1, '#040608');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, W, H);

          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 2;
          ctx.strokeRect(58, 22, 264, 248);

          ctx.fillStyle = '#64748b';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('VANCE SEC-LOCK // CELA 04', W / 2, 42);

          const startX = 82;
          const startY = 56;
          const btnW = 62;
          const btnH = 42;
          const gapX = 14;
          const gapY = 10;

          keys.forEach((row, r) => {
            row.forEach((label, c) => {
              const bx = startX + c * (btnW + gapX);
              const by = startY + r * (btnH + gapY);
              const mark = marked[label];

              ctx.fillStyle = mark ? '#152c22' : '#18202c';
              ctx.fillRect(bx, by, btnW, btnH);
              ctx.strokeStyle = mark ? '#22c55e' : '#334155';
              ctx.lineWidth = mark ? 2 : 1;
              ctx.strokeRect(bx, by, btnW, btnH);

              if (mark) {
                const uvGrad = ctx.createRadialGradient(
                  bx + btnW / 2,
                  by + btnH / 2,
                  2,
                  bx + btnW / 2,
                  by + btnH / 2,
                  24
                );
                uvGrad.addColorStop(0, `rgba(74, 222, 128, ${0.42 * mark.glow})`);
                uvGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
                ctx.fillStyle = uvGrad;
                ctx.fillRect(bx, by, btnW, btnH);

                ctx.fillStyle = '#86efac';
                ctx.font = 'bold 10px "JetBrains Mono", monospace';
                ctx.textAlign = 'right';
                ctx.fillText(mark.order, bx + btnW - 5, by + 13);
              }

              ctx.fillStyle = mark ? '#4ade80' : '#94a3b8';
              ctx.font = 'bold 18px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(label, bx + btnW / 2, by + 29);
            });
          });
        }
        ctx.restore();

        if (mx < -100) {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
          ctx.font = '10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('[ FOTO SUBEXPOSTA — MOVA A LUZ SOBRE A IMAGEM ]', W / 2, H / 2);
        } else {
          ctx.beginPath();
          ctx.arc(mx, my, 75, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      };

      const updatePos = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = W / rect.width;
        const scaleY = H / rect.height;
        renderScene((clientX - rect.left) * scaleX, (clientY - rect.top) * scaleY);
      };

      canvas.addEventListener('mousemove', (e) => updatePos(e.clientX, e.clientY));
      canvas.addEventListener('mouseleave', () => renderScene(-200, -200));
      canvas.addEventListener(
        'touchmove',
        (e) => {
          e.preventDefault();
          const t = e.touches[0];
          if (t) updatePos(t.clientX, t.clientY);
        },
        { passive: false }
      );

      renderScene(-200, -200);
    };

    const mountSpectrogramPlayer = (container) => {
      const playBtn = container.querySelector('#voice-play-btn');
      const statusEl = container.querySelector('#voice-status');
      const canvas = container.querySelector('#spectrogram-canvas');
      const ctx = canvas.getContext('2d');
      const W = 440;
      const H = 170;
      canvas.width = W;
      canvas.height = H;

      const clearCanvas = () => {
        ctx.fillStyle = '#020406';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.14)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, H * 0.56);
        ctx.lineTo(W, H * 0.56);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText('AGUDOS (4.4 kHz – 8.6 kHz)', 8, 14);
        ctx.fillText('RUÍDO GRAVE (< 2.2 kHz)', 8, H - 8);
      };

      clearCanvas();

      playBtn?.addEventListener('click', () => {
        if (state.spectrogramStream) {
          state.spectrogramStream.stop();
          state.spectrogramStream = null;
          cancelAnimationFrame(state.spectrogramRaf);
          playBtn.textContent = '▶ Reproduzir Áudio #14';
          statusEl.textContent = 'Pausado.';
          return;
        }

        clearCanvas();
        playBtn.textContent = '■ Parar Áudio';
        statusEl.textContent = 'Analisando espectro em tempo real (AnalyserNode)...';

        const stream = audio.createSpectrogramVoiceNote('CONTENCAO', () => {
          state.spectrogramStream = null;
          cancelAnimationFrame(state.spectrogramRaf);
          if (document.body.contains(playBtn)) {
            playBtn.textContent = '↻ Reproduzir Novamente';
            statusEl.textContent = 'Reprodução concluída.';
          }
        });

        if (!stream) return;
        state.spectrogramStream = stream;

        const { analyser, durationSec, maxFreq } = stream;
        const binCount = analyser.frequencyBinCount;
        const freqData = new Uint8Array(binCount);
        const nyquist = audio.ctx.sampleRate / 2;
        const startPerf = performance.now();
        let lastX = 0;

        const drawFrame = () => {
          if (!state.spectrogramStream || !document.body.contains(canvas)) return;
          const elapsed = (performance.now() - startPerf) / 1000;
          const progress = Math.min(1, elapsed / durationSec);
          const x = Math.floor(progress * (W - 2));

          analyser.getByteFrequencyData(freqData);

          const drawXStart = Math.max(0, lastX);
          const drawWidth = Math.max(1, x - drawXStart + 1);
          lastX = x;

          for (let py = 0; py < H; py++) {
            const freq = maxFreq * (1 - py / H);
            const bin = Math.min(binCount - 1, Math.max(0, Math.round((freq / nyquist) * binCount)));
            const v = freqData[bin];

            if (v > 28) {
              if (freq > 3600) {
                const intensity = Math.min(1, (v - 25) / 140);
                ctx.fillStyle = `rgba(74, 222, 128, ${intensity})`;
              } else {
                const intensity = Math.min(0.65, v / 255);
                ctx.fillStyle = `rgba(56, 189, 248, ${intensity * 0.55})`;
              }
              ctx.fillRect(drawXStart, py, drawWidth, 1.5);
            }
          }

          if (progress < 1) {
            state.spectrogramRaf = requestAnimationFrame(drawFrame);
          }
        };

        state.spectrogramRaf = requestAnimationFrame(drawFrame);
      });
    };

    const renderChatApp = () => {
      stopChatMedia();
      const extraChannels = engine.appExtensions?.chatChannels || [];
      const activeExtra = extraChannels.find(c => c.id === state.channel);

      const channelTitles = {
        'dev-interno': '# dev-interno — Engenharia & Auditoria',
        'suporte-ti': '# suporte-ti — Chamados Internos',
        'amanda-tiago': '@ Amanda & Tiago — Conversa Privada',
        'seguranca-turnoB': '# seguranca-turnoB — Ronda Subsolo',
        'audio-14': '# gravacoes — Áudio #14 (Câmara 04)',
      };

      win.contentEl.innerHTML = `
        <div class="app-split">
          <nav class="app-sidebar">
            <div class="app-sidebar-title">Canais — Setor 04</div>
            <button class="app-nav-item ${state.channel === 'dev-interno' ? 'active' : ''}" data-ch="dev-interno">
              <span># dev-interno</span><span class="app-badge">LED</span>
            </button>
            <button class="app-nav-item ${state.channel === 'suporte-ti' ? 'active' : ''}" data-ch="suporte-ti">
              <span># suporte-ti</span><span class="app-badge">TI</span>
            </button>
            <button class="app-nav-item ${state.channel === 'amanda-tiago' ? 'active' : ''}" data-ch="amanda-tiago">
              <span>@ Amanda &amp; Tiago</span>
            </button>
            <button class="app-nav-item ${state.channel === 'seguranca-turnoB' ? 'active' : ''}" data-ch="seguranca-turnoB">
              <span># seguranca-turnoB</span><span class="app-badge">IMG</span>
            </button>
            <button class="app-nav-item ${state.channel === 'audio-14' ? 'active' : ''}" data-ch="audio-14">
              <span>🎙 Áudio #14</span><span class="app-badge alert">WAV</span>
            </button>
            ${
              extraChannels.length > 0
                ? `<div class="app-sidebar-title">Ato II — Sinapse</div>` +
                  extraChannels
                    .map(
                      (c) => `
                  <button class="app-nav-item ${state.channel === c.id ? 'active' : ''}" data-ch="${c.id}">
                    <span>${c.label}</span>${c.badge ? `<span class="app-badge ${c.badgeClass || ''}">${c.badge}</span>` : ''}
                  </button>`
                    )
                    .join('')
                : ''
            }
          </nav>

          <div class="app-main">
            <div class="app-toolbar">
              <strong style="font-family:var(--font-mono); font-size:12px;">
                ${activeExtra ? activeExtra.title : channelTitles[state.channel] || '# v-chat'}
              </strong>
              <span style="font-family:var(--font-mono); font-size:10px; color:var(--os-text-muted);">Criptografia Interna Vance</span>
            </div>

            <div class="vchat-messages" id="vchat-messages-box"></div>
          </div>
        </div>
      `;

      const box = win.contentEl.querySelector('#vchat-messages-box');

      if (activeExtra) {
        activeExtra.render(box, { engine, win, state });
      } else if (state.channel === 'dev-interno') {
        // FASE 02: #dev-interno com fala do Tiago e LED Morse
        box.innerHTML = `
          <div class="chat-msg amanda">
            <div class="chat-msg-head"><span class="chat-author" style="color:#22c55e;">Dra. Amanda Salles</span><span class="chat-time">03:11</span></div>
            <div class="chat-text">Tiago, acabei de puxar a auditoria do servidor central. Qual é o codinome exato do projeto que o Julian está tocando aqui embaixo?</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Tiago Mendes (Dev Interno)</span><span class="chat-time">03:12</span></div>
            <div class="chat-text">
              Não digite o nome aqui, o filtro pega. Pulsei o código na luz de status da nossa conversa.
              <div class="morse-panel">
                <span class="morse-led" id="vchat-morse-led" title="Luz de Status da Conversa"></span>
                <div style="flex:1; min-width:0;">
                  <div style="font-size:10px; color:#8b949e; font-family:var(--font-mono);">LUZ DE STATUS (PULSO CONTÍNUO):</div>
                  <div class="morse-trace" id="vchat-morse-trace"></div>
                </div>
                <button class="app-btn phosphor" id="vchat-morse-audio-btn" type="button">
                  ${state.morseSoundOn ? '🔊 Bipes: ON' : '🔇 Ativar Bipes'}
                </button>
              </div>
            </div>
          </div>
        `;

        const ledEl = box.querySelector('#vchat-morse-led');
        const traceEl = box.querySelector('#vchat-morse-trace');
        const audioBtn = box.querySelector('#vchat-morse-audio-btn');

        audioBtn?.addEventListener('click', () => {
          audio.init();
          state.morseSoundOn = !state.morseSoundOn;
          audioBtn.textContent = state.morseSoundOn ? '🔊 Bipes: ON' : '🔇 Ativar Bipes';
        });

        startMorseLoop(ledEl, traceEl);

        if (engine.currentLevel === 2) {
          terminal.reactOnce(
            'l2-morse',
            'O Tiago sempre foi cuidadoso com o filtro da Vance... Se ele disse que deixou o codinome na conversa de #dev-interno, deve estar ali.'
          );
        }
      } else if (state.channel === 'suporte-ti') {
        // Pista da Fase 05: #suporte-ti comenta sobre atributo alt da img quebrada
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Carla (RH)</span><span class="chat-time">Ontem 16:40</span></div>
            <div class="chat-text">Pessoal, quando vocês revogam um crachá no V-Docs a foto some, mas ainda dá pra saber onde a pessoa trabalhava?</div>
          </div>
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author" style="color:#38bdf8;">Bruno (Suporte TI)</span><span class="chat-time">Ontem 16:42</span></div>
            <div class="chat-text">Quando a foto do crachá quebra, o atributo <code>alt</code> do HTML ainda entrega o setor do funcionário. O campo <code>data-local</code> também fica lá no código da página.</div>
          </div>
        `;
      } else if (state.channel === 'amanda-tiago') {
        // Pista da Fase 06: Conversa antiga Amanda & Tiago sobre Zero-Width em rascunhos
        box.innerHTML = `
          <div class="chat-msg">
            <div class="chat-msg-head"><span class="chat-author">Tiago Mendes</span><span class="chat-time">14/04 23:18</span></div>
            <div class="chat-text">Amanda, se a auditoria da diretoria bloquear teus e-mails, onde você vai guardar o nome dos financiadores?</div>
          </div>
          <div class="chat-msg amanda">
            <div class="chat-msg-head"><span class="chat-author" style="color:#22c55e;">Dra. Amanda Salles</span><span class="chat-time">14/04 23:20</span></div>
            <div class="chat-text">Vou salvar num rascunho em branco no V-Mail usando caracteres invisíveis Zero-Width Unicode. Para quem olha parece vazio, mas basta copiar o vazio e colar no terminal para revelar o texto.</div>
          </div>
        `;
      } else if (state.channel === 'seguranca-turnoB') {
        // FASE 07: #seguranca-turnoB com foto escura e comentário do guarda
        box.innerHTML = `
          <div class="chat-msg security">
            <div class="chat-msg-head"><span class="chat-author" style="color:#f59e0b;">Oficial R. Costa (Turno B)</span><span class="chat-time">03:19</span></div>
            <div class="chat-text">
              Travei a cela da Dra. Amanda no Setor 04. Postei a foto no escuro pra ninguém ler de longe, só passar uma luz em cima.
              <div class="keypad-photo-wrap">
                <canvas id="keypad-uv-canvas" class="keypad-photo-canvas"></canvas>
              </div>
            </div>
          </div>
        `;

        mountKeypadFlashlight(box.querySelector('#keypad-uv-canvas'));

        if (engine.currentLevel === 7) {
          terminal.reactOnce(
            'l7-keypad',
            'É o teclado da porta da minha cela! Foi esse mesmo guarda que passou aqui fora agora há pouco...'
          );
        }
      } else if (state.channel === 'audio-14') {
        // FASE 09: Áudio #14 com espectrograma AnalyserNode
        box.innerHTML = `
          <div class="chat-msg amanda">
            <div class="chat-msg-head"><span class="chat-author" style="color:#22c55e;">GRAVADOR AMBIENTAL — ÁUDIO #14</span><span class="chat-time">03:24</span></div>
            <div class="chat-text">
              Arquivo: <code>AUDIO_14_CORREDOR04.wav</code> (ruído ambiental com interferência aguda).
              <div class="voice-note-card" id="voice-note-widget">
                <div class="voice-note-controls">
                  <button class="app-btn phosphor" id="voice-play-btn" type="button">▶ Reproduzir Áudio #14</button>
                  <span id="voice-status" style="color:#94a3b8;">AUDIO_14_CORREDOR04.wav (6.2s)</span>
                </div>
                <canvas id="spectrogram-canvas" class="spectrogram-canvas"></canvas>
                <div class="spectrogram-axis">
                  <span>0.0s</span>
                  <span>Espectrograma Tempo Real (AnalyserNode)</span>
                  <span>6.2s</span>
                </div>
              </div>
            </div>
          </div>
        `;

        mountSpectrogramPlayer(box.querySelector('#voice-note-widget'));

        if (engine.currentLevel === 9) {
          terminal.reactOnce(
            'l9-audio',
            'Esse é o Áudio #14... Para os meus ouvidos parece só estática, mas sinto que tem alguma mensagem modulada ali dentro.'
          );
        }
      }

      win.contentEl.querySelectorAll('[data-ch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playKeyClick(90);
          state.channel = btn.dataset.ch;
          renderChatApp();
        });
      });

      if (diagnostics.isOpen) diagnostics.refresh();
    };

    renderChatApp();
    return win;
  });

  // --------------------------------------------------------------------------
  // 3. V-DOCS (Normas_TI.pdf, Memorando_04.doc, Ficha_Amanda.doc, Manual_Acustico.txt,
  //    Obito_S07.doc + sys_audit.log, dev_notes.log + Extensões Ato II)
  // --------------------------------------------------------------------------
  wm.registerApp('vdocs', (options = {}) => {
    const state = {
      docId: options.docId || 'normas-ti',
    };

    const win = wm.createWindow({
      id: 'vdocs',
      title: 'V-Docs — Leitor de Documentos & Logs',
      icon: '📄',
      width: 705,
      height: 470,
      content: '',
    });

    const renderDocsApp = () => {
      const extraDocs = engine.appExtensions?.docItems || [];
      const activeExtraDoc = extraDocs.find(d => d.id === state.docId);

      const baseDocNames = {
        'normas-ti': 'Normas_TI.pdf',
        'memorando-04': 'Memorando_04.doc',
        'ficha-amanda': 'Ficha_Amanda.doc',
        'manual-acustico': 'Manual_Acustico.txt',
        'obito-s07': 'Obito_S07.doc',
        'sys-audit-log': 'sys_audit.log',
        'dev-notes-log': 'dev_notes.log',
      };

      win.contentEl.innerHTML = `
        <div class="app-split">
          <nav class="app-sidebar">
            <div class="app-sidebar-title">Documentos S-04</div>
            <button class="app-nav-item ${state.docId === 'normas-ti' ? 'active' : ''}" data-doc="normas-ti">
              <span>Normas_TI.pdf</span>
            </button>
            <button class="app-nav-item ${state.docId === 'memorando-04' ? 'active' : ''}" data-doc="memorando-04">
              <span>Memorando_04.doc</span>
            </button>
            <button class="app-nav-item ${state.docId === 'ficha-amanda' ? 'active' : ''}" data-doc="ficha-amanda">
              <span>Ficha_Amanda.doc</span>
            </button>
            <button class="app-nav-item ${state.docId === 'manual-acustico' ? 'active' : ''}" data-doc="manual-acustico">
              <span>Manual_Acustico.txt</span>
            </button>
            <button class="app-nav-item ${state.docId === 'obito-s07' ? 'active' : ''}" data-doc="obito-s07">
              <span>Obito_S07.doc</span>
            </button>

            <div class="app-sidebar-title">Logs do Sistema</div>
            <button class="app-nav-item ${state.docId === 'sys-audit-log' ? 'active' : ''}" data-doc="sys-audit-log">
              <span>sys_audit.log</span>
            </button>
            <button class="app-nav-item ${state.docId === 'dev-notes-log' ? 'active' : ''}" data-doc="dev-notes-log">
              <span>dev_notes.log</span>
            </button>
            ${
              extraDocs.length > 0
                ? `<div class="app-sidebar-title">Projeto Sinapse</div>` +
                  extraDocs
                    .map(
                      (d) => `
                  <button class="app-nav-item ${state.docId === d.id ? 'active' : ''}" data-doc="${d.id}">
                    <span>${d.label}</span>
                  </button>`
                    )
                    .join('')
                : ''
            }
          </nav>

          <div class="app-main">
            <div class="app-toolbar">
              <span style="font-family:var(--font-mono); font-size:11.5px; color:var(--os-text-muted);">
                C:\\VANCE_OS\\SETOR_04\\${activeExtraDoc?.pathName || baseDocNames[state.docId] || state.docId}
              </span>
            </div>
            <div class="vdoc-paper" id="vdoc-paper-pane"></div>
          </div>
        </div>
      `;

      const paper = win.contentEl.querySelector('#vdoc-paper-pane');

      if (activeExtraDoc) {
        activeExtraDoc.render(paper, { engine, win });
      } else if (state.docId === 'normas-ti') {
        // Pista da Fase 03: Normas_TI.pdf
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">NORMAS OPERACIONAIS DE TI — VANCEOS v4.2</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">Documento Interno: Normas_TI.pdf // Revisão 04</div>
            </div>
            <span class="vdoc-doc-stamp">MANUAL TI</span>
          </div>
          <p style="margin-bottom:12px;">
            <strong>Seção 3.1 — Integridade de Mensagens em Quarentena:</strong><br/>
            Em caso de isolamento de setor, o cliente V-Mail pode ocultar o carimbo de data no corpo do e-mail por segurança.
          </p>
          <p style="margin-bottom:12px; padding:12px; background:var(--os-surface); border-left:3px solid var(--os-accent); font-family:var(--font-mono); font-size:12px;">
            "Quando o timestamp do V-Mail corromper, clique em Sincronizar e leia o registro DDMM no título da aba do navegador."
          </p>
          <p style="font-size:12px; color:var(--os-text-muted);">
            Seção 3.2 — Erros de interface durante o boot são gravados automaticamente em <code>boot_err.log</code> na área de trabalho.
          </p>
        `;
      } else if (state.docId === 'memorando-04') {
        // FASE 04: Memorando_04.doc com tarja preta (color: transparent)
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">MEMORANDO_04.DOC — CLASSIFICAÇÃO EXPERIMENTAL</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">Emissor: Dr. Julian Vance // Setor Subterrâneo 04</div>
            </div>
            <span class="vdoc-doc-stamp">TARJADO</span>
          </div>
          <p style="margin-bottom:12px;">
            Por determinação da Diretoria de Compliance, o parâmetro técnico de classificação do experimento no Setor 04 deve permanecer ocultado em terminais compartilhados.
          </p>
          <p style="margin-bottom:12px;">
            O protocolo de reescrita sináptica opera sob classificação de interface
            <span id="redacted-project-term" class="redacted-term" style="background-color:#050505; color:transparent;">NEURAL</span>
            em circuito fechado, com monitoramento contínuo das cobaias.
          </p>
          <p style="color:var(--os-text-muted); font-size:12px;">
            Registro de aplicação de censura arquivado em <code>sys_audit.log</code>.
          </p>
        `;

        if (engine.currentLevel === 4) {
          terminal.reactOnce(
            'l4-memo',
            'É esse memorando! Essa tarja preta está cobrindo exatamente o parâmetro de classificação que o backup está pedindo...'
          );
        }
      } else if (state.docId === 'ficha-amanda') {
        // FASE 05: Ficha_Amanda.doc com <img> quebrada (alt e data-local)
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">FICHA_AMANDA.DOC — CRACHÁ FUNCIONAL</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">Registro #VB-4419 // Status: CREDENCIAL REVOGADA</div>
            </div>
            <span class="vdoc-doc-stamp">IMAGEM 404</span>
          </div>

          <div class="badge-card">
            <div class="badge-photo-slot">
              <img
                id="amanda-badge-photo"
                class="badge-broken-img"
                src="vance-internal://corrupted/amanda_id_404.png"
                alt="SETOR_FUNCIONARIO: SUBSOLO 04"
                data-local="SUBSOLO 04"
                data-pesquisadora="Dra. Amanda Salles"
                data-status="CONTENCAO"
              />
              <span class="badge-broken-caption">[IMG QUEBRADA]<br/>amanda_id_404.png</span>
            </div>

            <div class="badge-fields">
              <div><span>NOME COMPLETO</span><strong>Dra. Amanda Salles</strong></div>
              <div><span>FUNÇÃO</span><strong>Pesquisadora Sênior — Auditoria</strong></div>
              <div><span>SETOR ALOCADO</span><strong style="color:#ef4444;">[REMOVIDO DO PAINEL]</strong></div>
              <div><span>ACESSO</span><strong>SUSPENSO ÀS 03:12</strong></div>
            </div>
          </div>
        `;

        if (engine.currentLevel === 5) {
          terminal.reactOnce(
            'l5-badge',
            'Apagaram mesmo a minha sala da minha ficha e quebraram a foto do crachá... Como é que a TI ainda rastreia funcionários quando isso acontece?'
          );
        }
      } else if (state.docId === 'manual-acustico') {
        // Pista da Fase 09: Manual_Acustico.txt
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">MANUAL_ACUSTICO.TXT — ENGENHARIA SUBTERRÂNEA</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">Diagnóstico de Áudio e Interferências — Nível -4</div>
            </div>
            <span class="vdoc-doc-stamp">TÉCNICO</span>
          </div>
          <div class="log-viewer-box">MANUAL ACÚSTICO DO SUBSOLO 04 — VANCE BIOTECH

1. RUÍDO DE FUNDO EM GRAVAÇÕES INTERNAS
As câmaras seladas produzem forte ruído de baixa frequência (&lt; 2.2 kHz), capaz de mascarar transmissões de voz comuns (ex.: Áudio #14).

2. SINAIS MODULADOS EM FREQUÊNCIAS AGUDAS
Interferências no subsolo da Vance BioTech modulam texto visível nas frequências agudas (entre 4.4 kHz e 8.6 kHz) quando reproduzidas no espectrograma de áudio em tempo real (AnalyserNode).

Recomendação: Reproduza o áudio completo no V-Chat e observe a faixa superior do espectrograma.</div>
        `;
      } else if (state.docId === 'obito-s07') {
        // FASE 10: Obito_S07.doc com comentário HTML real no DOM
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">OBITO_S07.DOC — TERMO DE TRANSFERÊNCIA / ÓBITO</div>
              <div style="font-family:var(--font-mono); font-size:11px; color:var(--os-text-muted);">Template Oficial // Sujeito Experimental S-07</div>
            </div>
            <span class="vdoc-doc-stamp">SIGILOSO</span>
          </div>
          <p style="font-size:12.5px; color:var(--os-text-muted); margin-bottom:10px;">
            Relatório padronizado de baixa civil. Os dados civis completos do paciente S-07 foram suprimidos da exibição visual neste formulário.
          </p>
          <div id="obito-s07-template">
            <table class="audit-table">
              <thead>
                <tr>
                  <th>REGISTRO</th>
                  <th>CÓDIGO</th>
                  <th>DESTINO INTERNO</th>
                  <th>STATUS OFICIAL</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>02:58:44</td>
                  <td>S-07 (COBAIA 07)</td>
                  <td>Sala Branca (Nível -5)</td>
                  <td style="color:#f59e0b;">ÓBITO DECLARADO À SUPERFÍCIE</td>
                </tr>
              </tbody>
            </table>
          </div>
        `;

        const target = paper.querySelector('#obito-s07-template');
        if (target) {
          const realComment = document.createComment(' Cobaia transferida para sala branca: LUCAS ');
          target.appendChild(realComment);
        }

        if (engine.currentLevel === 10) {
          terminal.reactOnce(
            'l10-obito',
            'Eles emitiram um atestado de óbito falso para a superfície enquanto transferiam a cobaia S-07 viva para a Sala Branca... Preciso do nome civil real dessa pessoa!'
          );
        }
      } else if (state.docId === 'sys-audit-log') {
        const log = LOG_FILES['sys_audit.log'];
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">${log.title}</div>
            </div>
            <span class="vdoc-doc-stamp">LOG</span>
          </div>
          <div class="log-viewer-box">${log.content.replace(
            /(\[INFO\].*)/g,
            '<span class="log-info">$1</span>'
          )}</div>
        `;
      } else if (state.docId === 'dev-notes-log') {
        const log = LOG_FILES['dev_notes.log'];
        paper.innerHTML = `
          <div class="vdoc-doc-header">
            <div>
              <div class="vdoc-doc-title">${log.title}</div>
            </div>
            <span class="vdoc-doc-stamp">LOG</span>
          </div>
          <div class="log-viewer-box">${log.content
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/(URGENTE:.*)/g, '<span class="log-warn">$1</span>')}</div>
        `;
      }

      win.contentEl.querySelectorAll('[data-doc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          audio.playKeyClick(100);
          state.docId = btn.dataset.doc;
          renderDocsApp();
        });
      });

      if (diagnostics.isOpen) diagnostics.refresh();
    };

    renderDocsApp();
    return win;
  });

  // --------------------------------------------------------------------------
  // 4. LABSYS (Telemetria do Setor 04)
  // --------------------------------------------------------------------------
  wm.registerApp('labsys', () => {
    const win = wm.createWindow({
      id: 'labsys',
      title: 'LabSys — Telemetria do Setor 04',
      icon: '🧬',
      width: 560,
      height: 410,
      content: `
        <div class="labsys-grid">
          <div class="lab-card">
            <div class="lab-card-title">NÍVEL DE OXIGÊNIO (O₂)</div>
            <div class="lab-big-val danger" id="labsys-o2-val">${wm.telemetry.o2}% [${wm.telemetry.o2Tag}]</div>
            <div class="lab-bar-track"><div class="lab-bar-fill" style="width:${wm.telemetry.o2}%"></div></div>
          </div>

          <div class="lab-card">
            <div class="lab-card-title">PORTAS DO SETOR 04</div>
            <div class="lab-big-val danger" style="font-size:18px;">${wm.telemetry.doors}</div>
            <div style="font-size:10.5px; color:var(--os-text-muted); margin-top:8px;">Pressão: ${wm.telemetry.psi} PSI</div>
          </div>

          <div class="lab-card">
            <div class="lab-card-title">REDE INTERNA SUBSOLO</div>
            <div class="lab-big-val ok" style="font-size:16px;">${wm.networkOnline ? 'ATIVA (RESTRITA)' : 'OFFLINE'}</div>
            <div style="font-size:10.5px; color:var(--os-text-muted); margin-top:6px;">Relógio: ${wm.telemetry.clock}</div>
          </div>

          <div class="lab-card">
            <div class="lab-card-title">TESTE DE SINAL SENOIDAL</div>
            <button class="app-btn phosphor" id="labsys-ping-btn" type="button" style="margin-top:4px;">∿ Emitir Pulso 440Hz</button>
            <div style="font-size:10px; color:var(--os-text-muted); margin-top:6px;">Calibração acústica S-04</div>
          </div>

          <div class="lab-log-box">
            [03:12:04] PORTAS: SELADAS — MODO CONTINGÊNCIA ATIVO<br/>
            [03:13:19] ANOMALIA DE STATUS DETECTADA EM V-CHAT (#dev-interno)<br/>
            [03:24:51] GRAVAÇÃO AMBIENTAL ARQUIVADA: ÁUDIO #14<br/>
            [03:33:00] RELÓGIO DO SETOR TRAVADO EM 03:33
          </div>
        </div>
      `,
    });

    win.contentEl.querySelector('#labsys-ping-btn')?.addEventListener('click', () => {
      audio.playSineWave(440, 320, 0.14);
    });

    return win;
  });

  // --------------------------------------------------------------------------
  // 5. EXPLORADOR DE ARQUIVOS (Inclui protocolo_amanda.sh e todos os logs/docs)
  // --------------------------------------------------------------------------
  wm.registerApp('explorador', () => {
    const files = [
      { name: 'boot_err.log', icon: '🗒', meta: 'Desktop · Log Boot', open: () => wm.launchApp('boot-err-log') },
      { name: 'protocolo_amanda.sh', icon: '⚙', meta: 'Script · Resgate', open: () => wm.launchApp('protocolo-script') },
      { name: 'Normas_TI.pdf', icon: '📘', meta: 'V-Docs · TI', open: () => wm.launchApp('vdocs', { docId: 'normas-ti', recreate: true }) },
      { name: 'Memorando_04.doc', icon: '📄', meta: 'V-Docs · Tarjado', open: () => wm.launchApp('vdocs', { docId: 'memorando-04', recreate: true }) },
      { name: 'sys_audit.log', icon: '🗒', meta: 'Log · Auditoria', open: () => wm.launchApp('vdocs', { docId: 'sys-audit-log', recreate: true }) },
      { name: 'Ficha_Amanda.doc', icon: '🪪', meta: 'V-Docs · Crachá', open: () => wm.launchApp('vdocs', { docId: 'ficha-amanda', recreate: true }) },
      { name: 'Manual_Acustico.txt', icon: '🔊', meta: 'V-Docs · Acústica', open: () => wm.launchApp('vdocs', { docId: 'manual-acustico', recreate: true }) },
      { name: 'Obito_S07.doc', icon: '🧾', meta: 'V-Docs · S-07', open: () => wm.launchApp('vdocs', { docId: 'obito-s07', recreate: true }) },
      { name: 'dev_notes.log', icon: '🗒', meta: 'Log · Dev', open: () => wm.launchApp('vdocs', { docId: 'dev-notes-log', recreate: true }) },
      { name: 'TELEMETRIA_S04.lab', icon: '🧬', meta: 'LabSys · Sensores', open: () => wm.launchApp('labsys') },
      ...(engine.appExtensions?.explorerItems || []),
    ];

    const win = wm.createWindow({
      id: 'explorador',
      title: 'Explorador — C:\\VANCE_OS\\SETOR_04',
      icon: '📁',
      width: 630,
      height: 430,
      content: `
        <div class="app-main">
          <div class="app-toolbar">
            <span style="font-family:var(--font-mono); font-size:11.5px;">📂 C:\\VANCE_OS\\SETOR_04\\</span>
            <span style="font-family:var(--font-mono); font-size:10.5px; color:var(--os-text-muted);">${files.length} arquivos</span>
          </div>
          <div class="explorer-grid" id="explorer-grid-box"></div>
        </div>
      `,
    });

    const grid = win.contentEl.querySelector('#explorer-grid-box');
    files.forEach((f) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'file-tile';
      btn.innerHTML = `
        <span class="file-tile-icon">${f.icon}</span>
        <span class="file-tile-name">${f.name}</span>
        <span class="file-tile-meta">${f.meta}</span>
      `;
      btn.addEventListener('click', () => {
        audio.playKeyClick(130);
        f.open();
      });
      grid.appendChild(btn);
    });

    return win;
  });
}
