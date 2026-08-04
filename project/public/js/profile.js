document.addEventListener('DOMContentLoaded', async () => {
  const user = await DLRequireAuth();
  if (!user) return;

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const form = document.getElementById('profile-form');
  const submitBtn = document.getElementById('profile-submit');

  function fillUser(u) {
    nameInput.value = u.name;
    emailInput.value = u.email;
    document.querySelectorAll('[data-user-initials]').forEach((el) => (el.textContent = DLInitials(u.name)));
    document.querySelectorAll('[data-user-name]').forEach((el) => (el.textContent = u.name));
    document.querySelectorAll('[data-user-email]').forEach((el) => (el.textContent = u.email));
    const idEl = document.getElementById('info-user-id');
    if (idEl) idEl.textContent = u._id;
    const createdEl = document.getElementById('info-created');
    if (createdEl) createdEl.textContent = new Date(u.createdAt).toLocaleString();
    const updatedEl = document.getElementById('info-updated');
    if (updatedEl) updatedEl.textContent = new Date(u.updatedAt).toLocaleString();
  }
  fillUser(user);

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

  [nameInput, emailInput].forEach((input) => input.addEventListener('input', () => setError(input, '')));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;
    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) { setError(nameInput, 'Enter your full name.'); valid = false; }
    if (!emailInput.value.trim()) { setError(emailInput, 'Email is required.'); valid = false; }
    else if (!isValidEmail(emailInput.value.trim())) { setError(emailInput, 'Enter a valid email address.'); valid = false; }
    if (!valid) return;

    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    try {
      const data = await DLApi('/profile', {
        method: 'PUT',
        body: { name: nameInput.value.trim(), email: emailInput.value.trim() }
      });
      fillUser(data.user);
      DLToast('Profile updated successfully.', 'success');
    } catch (err) {
      if (err.errors && err.errors.length) {
        err.errors.forEach((fe) => {
          if (fe.field === 'name') setError(nameInput, fe.message);
          if (fe.field === 'email') setError(emailInput, fe.message);
        });
      } else {
        DLToast(err.message || 'Could not update your profile.', 'error');
      }
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });

  document.querySelectorAll('[data-logout]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      btn.classList.add('btn-loading');
      await DLLogout();
    });
  });
});
