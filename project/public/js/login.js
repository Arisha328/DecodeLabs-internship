document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const toggleBtn = document.getElementById('toggle-password');
  const submitBtn = document.getElementById('login-submit');

  DLBindPasswordToggle(toggleBtn, passwordInput);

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

  [emailInput, passwordInput].forEach((input) => {
    input.addEventListener('input', () => setError(input, ''));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let valid = true;
    if (!emailInput.value.trim()) { setError(emailInput, 'Email is required.'); valid = false; }
    else if (!isValidEmail(emailInput.value.trim())) { setError(emailInput, 'Enter a valid email address.'); valid = false; }

    if (!passwordInput.value) { setError(passwordInput, 'Password is required.'); valid = false; }

    if (!valid) return;

    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;

    try {
      const data = await DLApi('/login', {
        method: 'POST',
        body: {
          email: emailInput.value.trim(),
          password: passwordInput.value,
          rememberMe: document.getElementById('remember-me').checked
        }
      });
      DLToast('Welcome back, ' + data.user.name.split(' ')[0] + '.', 'success');
      setTimeout(() => { window.location.href = '/dashboard.html'; }, 500);
    } catch (err) {
      if (err.errors && err.errors.length) {
        err.errors.forEach((fe) => {
          if (fe.field === 'email') setError(emailInput, fe.message);
          if (fe.field === 'password') setError(passwordInput, fe.message);
        });
      } else {
        DLToast(err.message || 'Invalid email or password.', 'error');
      }
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });

  // If already logged in, skip straight to the dashboard
  fetch('/api/profile', { credentials: 'include' })
    .then((r) => (r.ok ? window.location.replace('/dashboard.html') : null))
    .catch(() => {});
});
