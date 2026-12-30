/** USA Phone Mask: (XXX) XXX-XXXX */
function setupPhoneMask(inputId) {
  const phoneInput = document.getElementById(inputId);
  if (!phoneInput) return;

  phoneInput.addEventListener('input', (e) => {
    let digits = e.target.value.replace(/\D/g, '');

    if (digits.length === 11 && digits.startsWith('1')) {
      digits = digits.slice(1);
    }
    digits = digits.slice(0, 10);

    if (digits.length === 0) {
      e.target.value = '';
    } else if (digits.length <= 3) {
      e.target.value = `(${digits}`;
    } else if (digits.length <= 6) {
      e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    } else {
      e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
  });
}

/** Contact Form Sanitization & Validation */
function setupContactValidation() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('contactName');
  const companyInput = document.getElementById('contactCompany');
  const emailInput = document.getElementById('contactEmail');
  const phoneInput = document.getElementById('contactPhone');
  const messageInput = document.getElementById('contactMessage');
  const errorBanner = form.querySelector('.contact-error');
  let errorTimer = null;

  // Shows a single message in your shared <span> for 4 seconds
  const showErrorBanner = (message) => {
    if (!errorBanner) return;

    clearTimeout(errorTimer);

    errorBanner.textContent = message;
    errorBanner.classList.remove('d-none');

    errorTimer = setTimeout(() => {
      errorBanner.classList.add('d-none');
      errorBanner.textContent = '';
    }, 5000);
  };

  // Live sanitization rules
  const companyAllowRegex = /[^a-zA-Z0-9\s#@&:()~^º.-]/g;

  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/[^a-zA-ZÀ-ÿ\s'-]/g, '');
      nameInput.classList.remove('is-invalid');
    });
  }

  if (companyInput) {
    companyInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(companyAllowRegex, '');
      companyInput.classList.remove('is-invalid');
    });
  }

  [emailInput, messageInput].forEach(field => {
    if (!field) return;

    field.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/[<>]/g, '');
      field.classList.remove('is-invalid');
    });
  });

  if (phoneInput) {
    phoneInput.addEventListener('input', () => phoneInput.classList.remove('is-invalid'));
  }

  // Validate on submit (add "novalidate" on <form> so browser tooltips don't override this)
  form.setAttribute('novalidate', '');

  form.addEventListener('submit', (e) => {
    let errorMessage = '';

    // 1. Required: Name
    const nameVal = nameInput ? nameInput.value.trim() : '';
    if (!/^[a-zA-ZÀ-ÿ\s'-]{3,60}$/.test(nameVal)) {
      nameInput?.classList.add('is-invalid');
      errorMessage ||= 'Please enter your name (letters only, at least 3 characters).';
    }

    // 2. Optional: Company (only check allowed chars if filled)
    if (companyInput) {
      companyInput.value = companyInput.value.replace(companyAllowRegex, '');
    }

    // 3. Required: Email
    const emailVal = emailInput ? emailInput.value.trim() : '';
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(emailVal)) {
      emailInput?.classList.add('is-invalid');
      errorMessage ||= 'Please enter a valid email address.';
    }

    // 4. Optional: USA Phone (must be 10 digits only if user started typing one)
    const phoneDigits = phoneInput ? phoneInput.value.replace(/\D/g, '') : '';
    if (phoneDigits.length > 0 && phoneDigits.length !== 10) {
      phoneInput?.classList.add('is-invalid');
      errorMessage ||= 'Please enter a complete 10-digit USA phone number.';
    }

    // 5. Required: Message
    if (messageInput) {
      messageInput.value = messageInput.value.replace(/[<>]/g, '');
    }

    const msgVal = messageInput ? messageInput.value.trim() : '';
      if (msgVal.length < 50) {
        messageInput?.classList.add('is-invalid');
        errorMessage ||= 'Please enter a message (at least 50 characters).';
      }

    if (errorMessage) {
      e.preventDefault();
      showErrorBanner(errorMessage);
    }
  });
}


//function to load more experiences cards
function loadMoreExperiences() {
  const olderExp = document.getElementById("olderExperience");
  const toggleBtn = document.getElementById("loadMoreExp");

  if (olderExp && toggleBtn) {
    olderExp.addEventListener("shown.bs.collapse", () => {
      toggleBtn.innerHTML = '<i class="bi bi-dash-circle-dotted" aria-hidden="true"></i> See less';
      toggleBtn.title = "Show fewer jobs";
    });

    olderExp.addEventListener("hidden.bs.collapse", () => {
      toggleBtn.innerHTML = '<i class="bi bi-plus-circle-dotted" aria-hidden="true"></i> See more';
      toggleBtn.title = "Load more jobs";
    });
  }
}


document.addEventListener('DOMContentLoaded', () => {
  setupPhoneMask('contactPhone');
  setupContactValidation();
  loadMoreExperiences();
});
