/**
 * PROTOCOLO AMANDA — Prólogo (Tela de Boot Corporativo e Invasão de Amanda)
 * Narrativa puramente diegética: Amanda explica o Protocolo Amanda (backup das provas,
 * reset de fábrica do VanceOS, normalização do oxigênio e abertura das portas).
 */

import { audio } from '../audio.js';
import { normalizeKey } from '../terminal.js';

export function runPrologue({ onComplete }) {
  const bootScreen = document.getElementById('boot-screen');
  const corpPanel = document.getElementById('corp-login-panel');
  const bootStatusText = document.getElementById('boot-status-text');
  const glitchOverlay = document.getElementById('glitch-overlay');
  const invasionModal = document.getElementById('amanda-invasion-modal');
  const invasionLog = document.getElementById('invasion-log');
  const invasionControls = document.getElementById('invasion-controls');
  const invasionForm = document.getElementById('invasion-form');
  const invasionInput = document.getElementById('invasion-input');

  bootScreen.classList.remove('hidden');
  corpPanel.classList.remove('hidden');
  invasionModal.classList.add('hidden');
  invasionModal.classList.remove('shrinking');
  invasionLog.innerHTML = '';
  invasionControls.classList.add('hidden');

  const timers = [];
  let finished = false;

  const unlockAudio = () => {
    audio.init();
  };
  window.addEventListener('pointerdown', unlockAudio, { once: true });
  window.addEventListener('keydown', unlockAudio, { once: true });

  timers.push(
    setTimeout(() => {
      if (bootStatusText) {
        bootStatusText.textContent = 'ALERTA: Script clandestino detectado na porta serial S-04...';
        bootStatusText.style.color = '#f59e0b';
      }
    }, 1700)
  );

  // Após 3 segundos: Glitch visual/sonoro e invasão de Amanda
  timers.push(
    setTimeout(() => {
      triggerInvasion();
    }, 3000)
  );

  function triggerInvasion() {
    glitchOverlay.classList.remove('hidden');
    document.body.classList.add('screen-shake');
    audio.playGlitchStatic(520);

    timers.push(
      setTimeout(() => {
        glitchOverlay.classList.add('hidden');
        document.body.classList.remove('screen-shake');
        corpPanel.style.opacity = '0.18';
        corpPanel.style.filter = 'blur(2px)';
        invasionModal.classList.remove('hidden');
        audio.startAmbientDrone();
        streamAmandaIntro();
      }, 480)
    );
  }

  function streamAmandaIntro() {
    const lines = [
      { cls: 'sys', text: '[INTRUSÃO BEM-SUCEDIDA // PROTOCOLO_AMANDA.SH EM EXECUÇÃO]' },
      { cls: '', text: 'Por favor... não fecha esse terminal. Alguém finalmente atendeu na superfície.' },
      {
        cls: '',
        text: 'Eu sou a Dra. Amanda Salles, pesquisadora da Vance BioTech. O painel diz que o Setor 04 está vazio, mas eu estou trancada aqui embaixo com as portas seladas e o oxigênio em 34%.',
      },
      {
        cls: '',
        text: 'Antes de cortarem minha credencial, eu consegui programar o "Protocolo Amanda": um script clandestino em três etapas — fazer o backup completo das provas dos experimentos ilegais, executar um reset de fábrica no VanceOS e, com isso, normalizar o oxigênio e destravar as portas.',
      },
      {
        cls: 'warn',
        text: 'Daqui da cela eu não tenho acesso ao sistema de arquivos nem à rede corporativa. Você vai precisar vasculhar os documentos, e-mails, chats e logs do VanceOS para alimentar o script com os parâmetros e chaves corretos.',
      },
      {
        cls: 'sys',
        text: 'Digite CONECTAR (ou clique no botão abaixo) para acoplar meu terminal ao VanceOS e iniciar o Protocolo Amanda.',
      },
    ];

    lines.forEach((line, idx) => {
      timers.push(
        setTimeout(() => {
          const p = document.createElement('p');
          p.className = `invasion-line ${line.cls}`;
          p.textContent = line.text;
          invasionLog.appendChild(p);
          invasionLog.scrollTop = invasionLog.scrollHeight;
          audio.playKeyClick(idx * 25);

          if (idx === lines.length - 1) {
            invasionControls.classList.remove('hidden');
            invasionInput?.focus();
          }
        }, idx * 520)
      );
    });
  }

  function proceedToDesktop() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    audio.init();
    audio.startAmbientDrone();
    audio.playSuccessChime();

    // Terminal de Amanda encolhe suavemente para o canto inferior direito
    invasionModal.classList.add('shrinking');
    corpPanel.style.opacity = '0';

    setTimeout(() => {
      bootScreen.classList.add('hidden');
      invasionModal.classList.add('hidden');
      invasionModal.classList.remove('shrinking');
      corpPanel.style.opacity = '1';
      corpPanel.style.filter = 'none';
      onComplete?.();
    }, 620);
  }

  const onSubmit = (e) => {
    e.preventDefault();
    const typed = normalizeKey(invasionInput.value);
    if (!typed || typed === 'CONECTAR' || typed === 'INICIAR RESGATE') {
      proceedToDesktop();
    } else {
      audio.playErrorBuzz();
      const err = document.createElement('p');
      err.className = 'invasion-line warn';
      err.textContent = `> "${invasionInput.value}" não estabeleceu vínculo. Digite CONECTAR ou clique em [ INICIAR RESGATE ].`;
      invasionLog.appendChild(err);
      invasionLog.scrollTop = invasionLog.scrollHeight;
      invasionInput.value = '';
    }
  };

  invasionInput?.addEventListener('keydown', () => audio.playKeyClick(40));
  invasionForm?.addEventListener('submit', onSubmit);

  return () => {
    timers.forEach(clearTimeout);
    invasionForm?.removeEventListener('submit', onSubmit);
  };
}
