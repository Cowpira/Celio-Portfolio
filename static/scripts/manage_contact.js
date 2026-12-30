//function to update bootstrap alert banner
function setAlert(type = 'danger', message = '') {
  const alertBanner = document.getElementById('alerts');
  const alertMessage = document.getElementById('alertMessage');

  if (!alertBanner) return;
  alertBanner.classList.remove('alert-info', 'alert-danger', 'd-none', 'animated__fadeInDown');

  if (!message) {
    alertBanner.classList.add('alert-danger', 'd-none');

    if (alertMessage) alertMessage.textContent = '';
    return;
  }

  const variantClass = type === 'info' ? 'alert-info' : 'alert-danger';
  alertBanner.classList.add(variantClass);

  if (alertMessage) { alertMessage.textContent = message; }
  else { alertBanner.textContent = message; }
}


//function to reset contact form to its start state
function resetContactView() {
  const form = document.getElementById('contactForm');
  const successCard = document.getElementById('contactSuccessCard');

  setAlert('danger', '');
  if (form) {
    form.reset();
    form.classList.remove('d-none');
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  }

  if (successCard) {
    successCard.classList.remove('is-visible');
    successCard.classList.add( 'd-none');
  }
}


//function to close modal
function closeContactModal() {
  const modalEl = document.getElementById('contactModal');
  if (!modalEl) return;

  const closeTrigger = modalEl.querySelector('[data-bs-dismiss="modal"], .skills-modal-close, .close-modal');
  if (closeTrigger) {
    closeTrigger.click();
    return;
  }

  if (window.bootstrap && bootstrap.Modal) { bootstrap.Modal.getOrCreateInstance(modalEl).hide();  }

}


// Contact Form Send Message function
function sendContactMessage() {
  const form = document.getElementById('contactForm');
  const successCard = document.getElementById('contactSuccessCard');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    //wait for input_validate.js to run
    await Promise.resolve();
    if (form.querySelector('.is-invalid')) {
      setAlert('danger', '');
      return;
    }

    const nameInput = document.getElementById('contactName');
    const companyInput = document.getElementById('contactCompany');
    const emailInput = document.getElementById('contactEmail');
    const phoneInput = document.getElementById('contactPhone');
    const messageInput = document.getElementById('contactMessage');
    const submitBtn = document.getElementById('send-message');
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';

    //adding spinning icon in the button on submit
    setAlert('danger', '');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Sending...';
    }

    const payload = {
      name: nameInput ? nameInput.value.trim() : '',
      company: companyInput ? companyInput.value.trim() : '',
      email: emailInput ? emailInput.value.trim() : '',
      phone: phoneInput ? phoneInput.value.trim() : '',
      subject: document.getElementById('contactSubject')?.value || 'No subject',
      message: messageInput ? messageInput.value.trim() : '',
    };

    try {
      const res = await fetch('/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Something went wrong!');

      //show sucessCard if message sent
      form.classList.add('d-none');
      form.reset();

      if (successCard) {
        successCard.classList.remove('d-none');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            successCard.classList.add('is-visible');
          });
        });
      }
    } catch {
      setAlert('info', 'Could not send message. Please try again!');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHTML;
      }
    }
  });
}

  //dismiss alert error banners
document.addEventListener('click', (e) => {
  if (e.target.closest('#alerts .btn-close')) {
    setAlert('danger', '');
  }
  if (e.target.closest('#closeSuccessCard')) {
    closeContactModal();
    setTimeout(resetContactView, 400);
  }
});


document.addEventListener('DOMContentLoaded', () => {
  sendContactMessage();

  //reset the contact form after modal is closed
  const modalEl = document.getElementById('contactModal');
  if (modalEl) { modalEl.addEventListener('hidden.bs.modal', resetContactView); }
});
