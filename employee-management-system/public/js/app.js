// =============================================================
// Roster — Employee Management dashboard client
// Vanilla ES6, talks to the REST API at /api/employees
// =============================================================
(() => {
  'use strict';

  const API_BASE = '/api/employees';

  const DEPARTMENTS = [
    'Engineering', 'Product', 'Design', 'Marketing', 'Sales',
    'Human Resources', 'Finance', 'Operations', 'Customer Support', 'Legal',
  ];

  // ---------------- State ----------------
  const state = {
    search: '',
    department: '',
    status: '',
    sortBy: 'createdAt',
    order: 'desc',
    page: 1,
    limit: 10,
    totalPages: 1,
    editingId: null,
    pendingDeleteId: null,
    currentView: 'dashboard',
  };

  // ---------------- DOM refs ----------------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const tableBody = $('#employeeTableBody');
  const tableEmpty = $('#tableEmpty');
  const tableLoading = $('#tableLoading');
  const resultsCount = $('#resultsCount');
  const pagination = $('#pagination');

  const searchInput = $('#searchInput');
  const departmentFilter = $('#departmentFilter');
  const statusFilter = $('#statusFilter');
  const pageSizeSelect = $('#pageSizeSelect');

  const employeeModalOverlay = $('#employeeModalOverlay');
  const employeeForm = $('#employeeForm');
  const modalTitle = $('#modalTitle');
  const submitModalBtn = $('#submitModalBtn');

  const viewModalOverlay = $('#viewModalOverlay');
  const viewModalBody = $('#viewModalBody');

  const confirmModalOverlay = $('#confirmModalOverlay');

  const toastContainer = $('#toastContainer');

  const pageTitle = $('#pageTitle');
  const pageSubtitle = $('#pageSubtitle');
  const viewDashboard = $('#view-dashboard');
  const viewDepartments = $('#view-departments');
  const deptGrid = $('#deptGrid');
  const deptEmpty = $('#deptEmpty');

  const VIEW_META = {
    dashboard: { title: 'Dashboard', subtitle: 'Overview of your workforce' },
    employees: { title: 'Employees', subtitle: 'Search, filter, and manage every employee record' },
    departments: { title: 'Departments', subtitle: 'Headcount broken down by department' },
  };

  // =============================================================
  // Init
  // =============================================================
  function init() {
    populateDepartmentSelects();
    bindEvents();
    switchView('dashboard');
    fetchStats();
    fetchEmployees();
  }

  // =============================================================
  // View switching (Dashboard / Employees / Departments)
  // =============================================================
  function switchView(view) {
    if (!VIEW_META[view]) view = 'dashboard';
    state.currentView = view;

    // Highlight the matching nav item
    $$('.nav-item').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.view === view);
    });

    // Update the navbar heading
    pageTitle.textContent = VIEW_META[view].title;
    pageSubtitle.textContent = VIEW_META[view].subtitle;

    // "Dashboard" and "Employees" share the same page (stats + searchable
    // table); "Departments" swaps in a headcount-by-department view.
    if (view === 'departments') {
      viewDashboard.hidden = true;
      viewDepartments.hidden = false;
      renderDepartments();
    } else {
      viewDepartments.hidden = true;
      viewDashboard.hidden = false;
      // Dashboard shows the stat cards; the dedicated Employees view hides
      // them to focus on the table itself.
      $('#statsGrid').style.display = view === 'employees' ? 'none' : '';
    }
  }

  async function renderDepartments() {
    try {
      const { data } = await apiRequest(`${API_BASE}/stats/summary`);
      const byDept = data.byDepartment || [];
      const maxCount = byDept.reduce((max, d) => Math.max(max, d.count), 0) || 1;

      deptEmpty.hidden = byDept.length !== 0;
      deptGrid.innerHTML = '';

      byDept.forEach((dept) => {
        const name = dept._id || 'Unassigned';
        const card = document.createElement('div');
        card.className = 'dept-card';
        card.innerHTML = `
          <div class="dept-card-top">
            <span class="dept-icon">${getInitials(name) || '—'}</span>
            <span class="dept-count">${dept.count}</span>
          </div>
          <span class="dept-name">${escapeHtml(name)}</span>
          <div class="dept-bar-track">
            <div class="dept-bar-fill" style="width:${Math.round((dept.count / maxCount) * 100)}%"></div>
          </div>
        `;
        deptGrid.appendChild(card);
      });
    } catch (err) {
      showToast(err.message || 'Failed to load departments', 'error');
    }
  }

  function populateDepartmentSelects() {
    DEPARTMENTS.forEach((dept) => {
      const opt1 = document.createElement('option');
      opt1.value = dept; opt1.textContent = dept;
      departmentFilter.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = dept; opt2.textContent = dept;
      $('#fieldDepartment').appendChild(opt2);
    });
  }

  // =============================================================
  // Event bindings
  // =============================================================
  function bindEvents() {
    // Sidebar navigation (Dashboard / Employees / Departments)
    $$('.nav-item').forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(item.dataset.view);

        // Auto-close the mobile drawer after picking a destination
        $('#sidebar').classList.remove('is-open');
        $('#sidebarOverlay').classList.remove('is-open');
      });
    });

    // Sidebar toggle (mobile)
    $('#menuToggle').addEventListener('click', () => {
      $('#sidebar').classList.toggle('is-open');
      $('#sidebarOverlay').classList.toggle('is-open');
    });
    $('#sidebarOverlay').addEventListener('click', () => {
      $('#sidebar').classList.remove('is-open');
      $('#sidebarOverlay').classList.remove('is-open');
    });

    // Search (debounced)
    let searchTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.search = e.target.value.trim();
        state.page = 1;
        fetchEmployees();
      }, 350);
    });

    departmentFilter.addEventListener('change', (e) => {
      state.department = e.target.value;
      state.page = 1;
      fetchEmployees();
    });

    statusFilter.addEventListener('change', (e) => {
      state.status = e.target.value;
      state.page = 1;
      fetchEmployees();
    });

    pageSizeSelect.addEventListener('change', (e) => {
      state.limit = parseInt(e.target.value, 10);
      state.page = 1;
      fetchEmployees();
    });

    // Sortable headers
    $$('.employee-table thead th[data-sort]').forEach((th) => {
      th.addEventListener('click', () => {
        const field = th.dataset.sort;
        if (state.sortBy === field) {
          state.order = state.order === 'asc' ? 'desc' : 'asc';
        } else {
          state.sortBy = field;
          state.order = 'asc';
        }
        fetchEmployees();
      });
    });

    // Add employee
    $('#openAddModalBtn').addEventListener('click', () => openEmployeeModal());
    $('#closeModalBtn').addEventListener('click', closeEmployeeModal);
    $('#cancelModalBtn').addEventListener('click', closeEmployeeModal);
    employeeModalOverlay.addEventListener('click', (e) => {
      if (e.target === employeeModalOverlay) closeEmployeeModal();
    });

    employeeForm.addEventListener('submit', handleFormSubmit);

    // View modal
    $('#closeViewModalBtn').addEventListener('click', () => (viewModalOverlay.hidden = true));
    viewModalOverlay.addEventListener('click', (e) => {
      if (e.target === viewModalOverlay) viewModalOverlay.hidden = true;
    });

    // Confirm delete modal
    $('#cancelDeleteBtn').addEventListener('click', closeConfirmModal);
    confirmModalOverlay.addEventListener('click', (e) => {
      if (e.target === confirmModalOverlay) closeConfirmModal();
    });
    $('#confirmDeleteBtn').addEventListener('click', handleConfirmedDelete);

    // Escape key closes any open modal
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!employeeModalOverlay.hidden) closeEmployeeModal();
      if (!viewModalOverlay.hidden) viewModalOverlay.hidden = true;
      if (!confirmModalOverlay.hidden) closeConfirmModal();
    });
  }

  // =============================================================
  // API helpers
  // =============================================================
  async function apiRequest(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.success === false) {
      const message = body.message || `Request failed with status ${res.status}`;
      const err = new Error(message);
      err.errors = body.errors || [];
      throw err;
    }
    return body;
  }

  // =============================================================
  // Fetch + render stats
  // =============================================================
  async function fetchStats() {
    try {
      const { data } = await apiRequest(`${API_BASE}/stats/summary`);
      $('#statTotal').textContent = data.total ?? 0;
      $('#statActive').textContent = data.active ?? 0;
      $('#statLeave').textContent = data.onLeave ?? 0;
      $('#statAvgSalary').textContent = formatCurrency(data.avgSalary || 0, true);
    } catch (err) {
      // Non-fatal — dashboard still works without stats
      console.error('Failed to load stats', err);
    }
  }

  // =============================================================
  // Fetch + render employee list
  // =============================================================
  async function fetchEmployees() {
    toggleLoading(true);
    try {
      const params = new URLSearchParams({
        search: state.search,
        department: state.department,
        status: state.status,
        sortBy: state.sortBy,
        order: state.order,
        page: state.page,
        limit: state.limit,
      });

      const res = await apiRequest(`${API_BASE}?${params.toString()}`);
      state.totalPages = res.totalPages || 1;
      renderTable(res.data || []);
      renderPagination(res);
      updateSortIndicators();
    } catch (err) {
      showToast(err.message || 'Failed to load employees', 'error');
      renderTable([]);
    } finally {
      toggleLoading(false);
    }
  }

  function toggleLoading(isLoading) {
    tableLoading.hidden = !isLoading;
    tableBody.parentElement.parentElement.style.opacity = isLoading ? '0.5' : '1';
  }

  function renderTable(employees) {
    tableBody.innerHTML = '';
    tableEmpty.hidden = employees.length !== 0;

    employees.forEach((emp) => {
      const tr = document.createElement('tr');

      const initials = getInitials(emp.name);
      const statusClass = statusToClass(emp.status);

      tr.innerHTML = `
        <td>
          <div class="emp-cell">
            ${emp.profileImage
              ? `<img class="avatar" src="${escapeHtml(emp.profileImage)}" alt="${escapeHtml(emp.name)}" />`
              : `<span class="avatar">${initials}</span>`}
            <div>
              <div class="emp-name">${escapeHtml(emp.name)}</div>
              <div class="emp-email">${escapeHtml(emp.email)}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(emp.department)}</td>
        <td>${escapeHtml(emp.position)}</td>
        <td class="salary-cell">${formatCurrency(emp.salary)}</td>
        <td>${formatDate(emp.joiningDate)}</td>
        <td><span class="badge badge--${statusClass}">${escapeHtml(emp.status)}</span></td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" data-action="view" title="View details">
              <svg viewBox="0 0 24 24" fill="none"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6"/></svg>
            </button>
            <button class="icon-btn" data-action="edit" title="Edit employee">
              <svg viewBox="0 0 24 24" fill="none"><path d="M4 20h4l10.5-10.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16v4Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
            </button>
            <button class="icon-btn" data-action="delete" title="Delete employee">
              <svg viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m-8 0 1 13a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            </button>
          </div>
        </td>
      `;

      tr.querySelector('[data-action="view"]').addEventListener('click', () => openViewModal(emp));
      tr.querySelector('[data-action="edit"]').addEventListener('click', () => openEmployeeModal(emp));
      tr.querySelector('[data-action="delete"]').addEventListener('click', () => openConfirmModal(emp));

      tableBody.appendChild(tr);
    });
  }

  function renderPagination(res) {
    const { total = 0, currentPage = 1, totalPages = 1 } = res;
    resultsCount.textContent = total === 0
      ? 'No results'
      : `Showing ${(currentPage - 1) * state.limit + 1}–${Math.min(currentPage * state.limit, total)} of ${total}`;

    pagination.innerHTML = '';

    const makeBtn = (label, page, opts = {}) => {
      const btn = document.createElement('button');
      btn.className = 'page-btn' + (opts.active ? ' is-active' : '');
      btn.textContent = label;
      btn.disabled = !!opts.disabled;
      btn.addEventListener('click', () => {
        state.page = page;
        fetchEmployees();
      });
      return btn;
    };

    pagination.appendChild(makeBtn('‹', Math.max(1, currentPage - 1), { disabled: currentPage <= 1 }));

    const windowSize = 5;
    let start = Math.max(1, currentPage - Math.floor(windowSize / 2));
    let end = Math.min(totalPages, start + windowSize - 1);
    start = Math.max(1, end - windowSize + 1);

    for (let p = start; p <= end; p += 1) {
      pagination.appendChild(makeBtn(String(p), p, { active: p === currentPage }));
    }

    pagination.appendChild(makeBtn('›', Math.min(totalPages, currentPage + 1), { disabled: currentPage >= totalPages }));
  }

  function updateSortIndicators() {
    $$('.employee-table thead th[data-sort]').forEach((th) => {
      th.classList.remove('sorted-asc', 'sorted-desc');
      if (th.dataset.sort === state.sortBy) {
        th.classList.add(state.order === 'asc' ? 'sorted-asc' : 'sorted-desc');
      }
    });
  }

  // =============================================================
  // Add / Edit modal
  // =============================================================
  function openEmployeeModal(employee = null) {
    employeeForm.reset();
    clearFormErrors();
    state.editingId = employee ? employee._id : null;
    modalTitle.textContent = employee ? 'Edit Employee' : 'Add Employee';
    $('#submitModalBtn .btn-label').textContent = employee ? 'Save Changes' : 'Save Employee';

    if (employee) {
      $('#employeeId').value = employee._id;
      $('#fieldName').value = employee.name || '';
      $('#fieldEmail').value = employee.email || '';
      $('#fieldPhone').value = employee.phone || '';
      $('#fieldDepartment').value = employee.department || '';
      $('#fieldPosition').value = employee.position || '';
      $('#fieldSalary').value = employee.salary ?? '';
      $('#fieldJoiningDate').value = employee.joiningDate ? employee.joiningDate.substring(0, 10) : '';
      $('#fieldStatus').value = employee.status || 'Active';
      $('#fieldProfileImage').value = employee.profileImage || '';
    } else {
      $('#employeeId').value = '';
      $('#fieldJoiningDate').value = new Date().toISOString().substring(0, 10);
      $('#fieldStatus').value = 'Active';
    }

    employeeModalOverlay.hidden = false;
    $('#fieldName').focus();
  }

  function closeEmployeeModal() {
    employeeModalOverlay.hidden = true;
    state.editingId = null;
  }

  function clearFormErrors() {
    $$('.field-error').forEach((el) => (el.textContent = ''));
    $$('.form-field').forEach((el) => el.classList.remove('has-error'));
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    clearFormErrors();

    const payload = {
      name: $('#fieldName').value.trim(),
      email: $('#fieldEmail').value.trim(),
      phone: $('#fieldPhone').value.trim(),
      department: $('#fieldDepartment').value,
      position: $('#fieldPosition').value.trim(),
      salary: Number($('#fieldSalary').value),
      joiningDate: $('#fieldJoiningDate').value,
      status: $('#fieldStatus').value,
      profileImage: $('#fieldProfileImage').value.trim(),
    };

    setSubmitLoading(true);

    try {
      if (state.editingId) {
        await apiRequest(`${API_BASE}/${state.editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Employee updated successfully', 'success');
      } else {
        await apiRequest(API_BASE, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Employee added successfully', 'success');
      }

      closeEmployeeModal();
      fetchEmployees();
      fetchStats();
    } catch (err) {
      if (err.errors && err.errors.length) {
        applyFieldErrors(err.errors);
      }
      showToast(err.message || 'Something went wrong', 'error');
    } finally {
      setSubmitLoading(false);
    }
  }

  function applyFieldErrors(errors) {
    // Best-effort mapping of backend error strings to fields by keyword
    const fieldMap = {
      name: 'name', email: 'email', phone: 'phone', department: 'department',
      position: 'position', salary: 'salary', 'joining date': 'joiningDate', status: 'status',
    };
    errors.forEach((msg) => {
      const lower = msg.toLowerCase();
      const key = Object.keys(fieldMap).find((k) => lower.includes(k));
      if (key) {
        const fieldName = fieldMap[key];
        const errEl = document.querySelector(`[data-error-for="${fieldName}"]`);
        if (errEl) {
          errEl.textContent = msg;
          errEl.closest('.form-field').classList.add('has-error');
        }
      }
    });
  }

  function setSubmitLoading(isLoading) {
    submitModalBtn.disabled = isLoading;
    submitModalBtn.querySelector('.btn-label').hidden = isLoading;
    submitModalBtn.querySelector('.btn-spinner').hidden = !isLoading;
  }

  // =============================================================
  // View modal
  // =============================================================
  function openViewModal(emp) {
    const initials = getInitials(emp.name);
    viewModalBody.innerHTML = `
      <div class="view-header">
        ${emp.profileImage
          ? `<img class="avatar view-avatar" src="${escapeHtml(emp.profileImage)}" alt="${escapeHtml(emp.name)}" />`
          : `<span class="avatar view-avatar">${initials}</span>`}
        <div>
          <div class="view-name">${escapeHtml(emp.name)}</div>
          <div class="view-position">${escapeHtml(emp.position)} · ${escapeHtml(emp.department)}</div>
        </div>
      </div>
      <div class="view-grid">
        <div class="view-item"><span class="k">Email</span><span class="v">${escapeHtml(emp.email)}</span></div>
        <div class="view-item"><span class="k">Phone</span><span class="v">${escapeHtml(emp.phone)}</span></div>
        <div class="view-item"><span class="k">Salary</span><span class="v">${formatCurrency(emp.salary)}</span></div>
        <div class="view-item"><span class="k">Status</span><span class="v">${escapeHtml(emp.status)}</span></div>
        <div class="view-item"><span class="k">Joining Date</span><span class="v">${formatDate(emp.joiningDate)}</span></div>
        <div class="view-item"><span class="k">Years of Service</span><span class="v">${emp.yearsOfService ?? 0}</span></div>
        <div class="view-item"><span class="k">Created</span><span class="v">${formatDate(emp.createdAt)}</span></div>
        <div class="view-item"><span class="k">Last Updated</span><span class="v">${formatDate(emp.updatedAt)}</span></div>
      </div>
    `;
    viewModalOverlay.hidden = false;
  }

  // =============================================================
  // Delete confirmation
  // =============================================================
  function openConfirmModal(emp) {
    state.pendingDeleteId = emp._id;
    $('#confirmMessage').textContent = `This will permanently remove ${emp.name} from your records. This action cannot be undone.`;
    confirmModalOverlay.hidden = false;
  }

  function closeConfirmModal() {
    confirmModalOverlay.hidden = true;
    state.pendingDeleteId = null;
  }

  async function handleConfirmedDelete() {
    if (!state.pendingDeleteId) return;
    const btn = $('#confirmDeleteBtn');
    btn.disabled = true;
    try {
      await apiRequest(`${API_BASE}/${state.pendingDeleteId}`, { method: 'DELETE' });
      showToast('Employee deleted', 'success');
      closeConfirmModal();
      fetchEmployees();
      fetchStats();
    } catch (err) {
      showToast(err.message || 'Failed to delete employee', 'error');
    } finally {
      btn.disabled = false;
    }
  }

  // =============================================================
  // Toasts
  // =============================================================
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `<span class="toast-dot"></span><span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.2s ease';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 200);
    }, 3200);
  }

  // =============================================================
  // Utilities
  // =============================================================
  function getInitials(name = '') {
    return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join('');
  }

  function statusToClass(status) {
    if (status === 'Active') return 'active';
    if (status === 'On Leave') return 'leave';
    return 'terminated';
  }

  function formatCurrency(value, compact = false) {
    if (compact && value >= 1000) {
      return '$' + (value / 1000).toFixed(1) + 'k';
    }
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value || 0);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function escapeHtml(str = '') {
    const div = document.createElement('div');
    div.textContent = String(str);
    return div.innerHTML;
  }

  document.addEventListener('DOMContentLoaded', init);
})();
