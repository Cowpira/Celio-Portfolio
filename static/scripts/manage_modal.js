function setupModal(modalId, triggerSelector, closeOnBackdrop= true) {
  const modal = document.getElementById(modalId);
  const triggers = document.querySelectorAll(triggerSelector);

  if (!modal || !triggers.length) return;

  const closeBtns = modal.querySelectorAll('[data-close-modal], .skills-modal-close');
  const modalAnimatedEls = modal.querySelectorAll('[data-modal-animate]');

  let savedScrollY = 0;
  let isClosing = false;

  const openModal = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isClosing) return;

    //lock the backgroud page to prevent schooling back to top
    savedScrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${savedScrollY}px`;
    document.body.style.width = '100%';

    modal.classList.remove('is-closing');
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');

    // adding animation css into modals header
    modalAnimatedEls.forEach(el => {
      const classes = (el.dataset.modalAnimate || 'animate__flipInX').trim().split(/\s+/);
      void el.offsetWidth;
      el.classList.add('animate__animated', ...classes);
    });
  };
  const closeModal = () => {
    if (!modal.classList.contains('is-open') || isClosing) return;
    isClosing = true;

    // Trigger the CSS fade-out & scale-down animation first
    modal.classList.remove('is-open');
    modal.classList.add('is-closing');
    modal.setAttribute('aria-hidden', 'true');

    // reset modal header to animation removed
    modalAnimatedEls.forEach(el => {
      const classes = (el.dataset.modalAnimate || 'animate__flipInX').trim().split(/\s+/);
      el.classList.remove('animate__animated', ...classes);
    });

    setTimeout(() => {
      modal.classList.remove('is-closing');
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      isClosing = false;
    }, 650);
  };

  triggers.forEach(btn => btn.addEventListener('click', openModal));
  closeBtns.forEach(btn => btn.addEventListener('click', closeModal));

  const modalCard = modal.querySelector('.skills-modal-card, .contact-modal-card');
  let pulseTimer = null;

  modal.addEventListener('click', (e) => {
    if (modalCard && modalCard.contains(e.target)) return;

    if (closeOnBackdrop) {
      closeModal();
    } else if (modalCard) {
      clearTimeout(pulseTimer)
      modalCard.classList.add('is-pulsing');
      pulseTimer = setTimeout(() => {
        modalCard.classList.remove('is-pulsing');
      }, 455);
    }
  });

  document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });
}

// calling modal function and passing each model skills and contact
document.addEventListener('DOMContentLoaded', () => {
  setupModal('skillsModal', '#openSkillsModal', true);
  setupModal('contactModal', '#openContactModal, #openContactModal2', false);
});
