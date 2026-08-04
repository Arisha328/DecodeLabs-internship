/* =========================================================
   DecodeLabs · Shared client utilities
   Toasts, API helper, scroll-reveal, mobile nav, auth guard.
   Loaded on every page before the page-specific script.
   ========================================================= */

(function () {
  document.body.classList.add('page-enter');

  /* ---------- Toasts ---------- */
  function ensureToastStack() {
    let stack = document.querySelector('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }

  const ICONS = {
    success: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 12.5l2.5 2.5L16 9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    error: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01" stroke-linecap="round"/></svg>',
    info: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8h.01M12 11v5" stroke-linecap="round"/></svg>'
  };

  function toast(message, type) {
    type = type || 'info';
    const stack = ensureToastStack();
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.innerHTML = (ICONS[type] || ICONS.info) + '<div class="toast-msg"></div>';
    el.querySelector('.toast-msg').textContent = message;
    stack.appendChild(el);
    const timer = setTimeout(() => dismiss(el), 4200);
    el.addEventListener('click', () => { clearTimeout(timer); dismiss(el); });
    function dismiss(node) {
      node.classList.add('leaving');
      setTimeout(() => node.remove(), 280);
    }
  }
  window.DLToast = toast;

  /* ---------- API helper ---------- */
  async function api(path, options) {
    options = options || {};
    const res = await fetch('/api' + path, Object.assign({
      headers: Object.assign({ 'Content-Type': 'application/json' }, options.headers || {}),
      credentials: 'include'
    }, options, {
      body: options.body ? JSON.stringify(options.body) : undefined
    }));
    let data = null;
    try { data = await res.json(); } catch (e) { /* no body */ }
    if (!res.ok) {
      const err = new Error((data && data.message) || 'Something went wrong. Please try again.');
      err.status = res.status;
      err.errors = data && data.errors;
      throw err;
    }
    return data;
  }
  window.DLApi = api;

  /* ---------- Mobile nav toggle (landing) ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', () => {
        const open = links.classList.toggle('mobile-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    /* ---------- Scroll reveal ---------- */
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15 });
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('in-view'));
    }

    /* ---------- Sidebar (dashboard/profile) ---------- */
    const menuBtn = document.querySelector('.menu-btn');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    const closeBtn = document.querySelector('.sidebar-close');
    function closeSidebar() { sidebar && sidebar.classList.remove('open'); overlay && overlay.classList.remove('show'); }
    if (menuBtn && sidebar) {
      menuBtn.addEventListener('click', () => { sidebar.classList.add('open'); overlay && overlay.classList.add('show'); });
    }
    closeBtn && closeBtn.addEventListener('click', closeSidebar);
    overlay && overlay.addEventListener('click', closeSidebar);
  });

  /* ---------- Password visibility toggle ---------- */
  window.DLBindPasswordToggle = function (toggleEl, inputEl) {
    toggleEl.addEventListener('click', () => {
      const isPw = inputEl.type === 'password';
      inputEl.type = isPw ? 'text' : 'password';
      toggleEl.innerHTML = isPw ? EYE_OFF : EYE_ON;
    });
  };
  const EYE_ON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.94 10.94 0 0112 19c-7 0-11-7-11-7a21.6 21.6 0 015.06-6.06M9.9 4.24A10.4 10.4 0 0112 4c7 0 11 7 11 7a21.6 21.6 0 01-2.34 3.14M14.12 14.12a3 3 0 11-4.24-4.24"/><path d="M1 1l22 22" stroke-linecap="round"/></svg>';

  /* ---------- Logout (shared) ---------- */
  window.DLLogout = async function () {
    try { await api('/logout', { method: 'POST' }); } catch (e) { /* ignore */ }
    window.location.href = '/login.html';
  };

  /* ---------- Auth guard for protected pages ---------- */
  window.DLRequireAuth = async function () {
    try {
      const data = await api('/profile');
      return data.user;
    } catch (e) {
      window.location.href = '/login.html';
      return null;
    }
  };

  /* ---------- Initials helper ---------- */
  window.DLInitials = function (name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    return ((parts[0] || '')[0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  };
})();
