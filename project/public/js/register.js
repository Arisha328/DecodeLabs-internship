document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('register-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmInput = document.getElementById('confirm-password');
  const togglePw = document.getElementById('toggle-password');
  const toggleConfirm = document.getElementById('toggle-confirm-password');
  const submitBtn = document.getElementById('register-submit');
  const strengthTrack = document.getElementById('pw-strength-track');
  const strengthLabel = document.getElementById('pw-strength-label');
  const formView = document.getElementById('register-form-view');
  const successView = document.getElementById('register-success-view');

  DLBindPasswordToggle(togglePw, passwordInput);
  DLBindPasswordToggle(toggleConfirm, confirmInput);

  function setError(input, message) {
    const wrap = input.closest('.field');
    const errEl = wrap.querySelector('.field-error');
    if (message) {
      input.classList.add('has-error');
      errEl.textContent = message;
      errEl.classList.add('show');
    } else {
      input.classList.remove('has-error');
      errEl.classList.remove('show');
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function scorePassword(value) {
    let score = 0;
    if (value.length >= 8) score++;
    if (value.length >= 12) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    return Math.min(score, 4);
  }

  const STRENGTH_META = [
    { label: 'Very weak', color: 'var(--danger)' },
    { label: 'Weak', color: 'var(--warning)' },
    { label: 'Fair', color: 'var(--warning)' },
    { label: 'Strong', color: 'var(--teal-500)' },
    { label: 'Very strong', color: 'var(--teal-600)' }
  ];

  passwordInput.addEventListener('input', () => {
    setError(passwordInput, '');
    const value = passwordInput.value;
    const score = value ? scorePassword(value) : -1;
    const bars = strengthTrack.querySelectorAll('span');
    bars.forEach((bar, i) => {
      bar.style.background = i <= score ? STRENGTH_META[Math.max(score, 0)].color : 'var(--surface-2)';
    });
    strengthLabel.textContent = score < 0 ? 'Use 8+ characters with a number and symbol' : STRENGTH_META[score].label;
    strengthLabel.style.color = score < 0 ? 'var(--ink-faint)' : STRENGTH_META[score].color;
  });

  [nameInput, emailInput, confirmInput].forEach((input) => {
    input.addEventListener('input', () => setError(input, ''));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;

    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      setError(nameInput, 'Enter your full name.'); valid = false;
    }
    if (!emailInput.value.trim()) { setError(emailInput, 'Email is required.'); valid = false; }
    else if (!isValidEmail(emailInput.value.trim())) { setError(emailInput, 'Enter a valid email address.'); valid = false; }

    if (!passwordInput.value || passwordInput.value.length < 8) {
      setError(passwordInput, 'Password must be at least 8 characters.'); valid = false;
    }
    if (confirmInput.value !== passwordInput.value || !confirmInput.value) {
      setError(confirmInput, 'Passwords do not match.'); valid = false;
    }

    if (!valid) return;

    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;

    try {
      await DLApi('/register', {
        method: 'POST',
        body: {
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          password: passwordInput.value,
          confirmPassword: confirmInput.value
        }
      });

      formView.classList.add('hidden');
      successView.classList.remove('hidden');
      successView.classList.add('fade-up');
      DLToast('Account created successfully.', 'success');
      setTimeout(() => { window.location.href = '/dashboard.html'; }, 1500);
    } catch (err) {
      if (err.errors && err.errors.length) {
        err.errors.forEach((fe) => {
          const map = { name: nameInput, email: emailInput, password: passwordInput, confirmPassword: confirmInput };
          if (map[fe.field]) setError(map[fe.field], fe.message);
        });
      } else {
        DLToast(err.message || 'Could not create your account.', 'error');
      }
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });

  fetch('/api/profile', { credentials: 'include' })
    .then((r) => (r.ok ? window.location.replace('/dashboard.html') : null))
    .catch(() => {});
});
