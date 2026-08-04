/* Landing page interactions: FAQ accordion */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    q.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((el) => el.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  // If a session already exists, swap the nav CTA to "Go to dashboard"
  fetch('/api/profile', { credentials: 'include' })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then(() => {
      document.querySelectorAll('[data-auth-cta]').forEach((el) => {
        el.textContent = 'Go to dashboard';
        el.setAttribute('href', '/dashboard.html');
      });
    })
    .catch(() => {});
});
