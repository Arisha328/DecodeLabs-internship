/**
 * ui.js
 * Generic, reusable UI helpers: toast notifications, modal open/close,
 * page navigation, and small DOM utilities. Contains no business logic
 * about employees -- that lives in app.js.
 */

/* ---------------------------- Toast Notifications ---------------------------- */
const TOAST_ICONS = {
  success: 'fa-circle-check',
  error: 'fa-circle-exclamation',
  warning: 'fa-triangle-exclamation',
  info: 'fa-circle-info',
};

const TOAST_TITLES = {
  success: 'Success',
  error: 'Error',
  warning: 'Warning',
  info: 'Info',
};

/**
 * Show a toast notification in the top-right corner.
 * @param {string} message
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {number} duration - ms before auto-dismiss
 */
function showToast(message, type = 'info', duration = 3800) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${TOAST_ICONS[type] || TOAST_ICONS.info} toast-icon"></i>
    <div class="toast-body">
      <strong>${TOAST_TITLES[type] || 'Notice'}</strong>
      <span>${escapeHtml(message)}</span>
    </div>
    <button class="toast-close" aria-label="Dismiss"><i class="fa-solid fa-xmark"></i></button>
  `;

  const remove = () => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 280);
  };

  toast.querySelector('.toast-close').addEventListener('click', remove);
  container.appendChild(toast);
  setTimeout(remove, duration);
}

/* ---------------------------- Escaping helper ---------------------------- */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

/* ---------------------------- Modal helpers ---------------------------- */
function openModal(overlayId) {
  document.getElementById(overlayId).classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(overlayId) {
  document.getElementById(overlayId).classList.remove('active');
  document.body.style.overflow = '';
}

/* ---------------------------- Page navigation ---------------------------- */
function navigateTo(pageName) {
  document.querySelectorAll('.page').forEach((el) => el.classList.remove('active'));
  const target = document.getElementById(`page-${pageName}`);
  if (target) target.classList.add('active');

  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.page === pageName);
  });

  // Close mobile nav if open
  const navLinks = document.getElementById('navLinks');
  navLinks.classList.remove('open');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------------------------- Field error helpers ---------------------------- */
/** Clears all inline validation error messages/styles on the employee form. */
function clearFormErrors() {
  document.querySelectorAll('#employeeForm .field-error').forEach((el) => {
    el.textContent = '';
  });
  document.querySelectorAll('#employeeForm input, #employeeForm select').forEach((el) => {
    el.classList.remove('invalid');
  });
}

/**
 * Renders backend validation errors (the `errors` object from a 400 response)
 * onto their matching form fields.
 * @param {Object} errors - e.g. { email: 'Please provide a valid email address.' }
 */
function renderFormErrors(errors = {}) {
  Object.entries(errors).forEach(([field, message]) => {
    const errorEl = document.querySelector(`[data-error-for="${field}"]`);
    const inputEl = document.getElementById(field);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.add('invalid');
  });
}

/* ---------------------------- Formatting helpers ---------------------------- */
function formatCurrency(amount) {
  return `$${Number(amount).toLocaleString('en-US')}`;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function initials(firstName, lastName) {
  return `${(firstName || '?')[0]}${(lastName || '?')[0]}`.toUpperCase();
}

function statusBadgeClass(status) {
  if (status === 'Active') return 'badge-active';
  if (status === 'On Leave') return 'badge-leave';
  if (status === 'Terminated') return 'badge-terminated';
  return 'badge-active';
}
