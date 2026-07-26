/**
 * app.js
 * Main application logic: wires up navigation, loads/renders employees,
 * handles the add/edit form, delete confirmation, search/filter, and the
 * dashboard statistics. Depends on api.js (EmployeeAPI) and ui.js (helpers).
 */

const DEPARTMENTS = [
  'Engineering',
  'Human Resources',
  'Sales',
  'Marketing',
  'Finance',
  'Operations',
  'Customer Support',
  'IT',
];

// Local cache of the currently loaded employee list (post-filter).
let currentEmployees = [];
let pendingDeleteId = null;
let isEditMode = false;

/* ============================================================
   INITIALIZATION
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  populateDepartmentOptions();
  bindNavigation();
  bindModalEvents();
  bindToolbarEvents();
  bindFormSubmit();

  // Default landing page is already visible; lazily load data when the
  // user actually visits dashboard/employees to keep first paint fast.
  loadEmployees();
  loadDashboardStats();
});

/** Fill both the filter dropdown and the modal form's department dropdown. */
function populateDepartmentOptions() {
  const filterSelect = document.getElementById('departmentFilter');
  const formSelect = document.getElementById('department');

  DEPARTMENTS.forEach((dept) => {
    const filterOpt = document.createElement('option');
    filterOpt.value = dept;
    filterOpt.textContent = dept;
    filterSelect.appendChild(filterOpt);

    const formOpt = document.createElement('option');
    formOpt.value = dept;
    formOpt.textContent = dept;
    formSelect.appendChild(formOpt);
  });
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function bindNavigation() {
  document.querySelectorAll('[data-page]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const page = el.dataset.page;
      navigateTo(page);
      if (page === 'dashboard') loadDashboardStats();
      if (page === 'employees') loadEmployees();
    });
  });

  document.getElementById('navToggle').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });

  document.getElementById('navAddEmployee').addEventListener('click', (e) => {
    e.preventDefault();
    openAddModal();
  });

  document.getElementById('dashboardAddBtn').addEventListener('click', openAddModal);
  document.getElementById('employeesAddBtn').addEventListener('click', openAddModal);
}

/* ============================================================
   TOOLBAR: search + filters
   ============================================================ */
function bindToolbarEvents() {
  let searchTimeout;
  document.getElementById('searchInput').addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(loadEmployees, 350); // debounce
  });

  document.getElementById('departmentFilter').addEventListener('change', loadEmployees);
  document.getElementById('statusFilter').addEventListener('change', loadEmployees);
}

/* ============================================================
   LOAD & RENDER EMPLOYEES
   ============================================================ */
async function loadEmployees() {
  const grid = document.getElementById('employeeGrid');
  grid.innerHTML = `
    <div class="loader-wrap"><div class="spinner"></div></div>
  `;

  const search = document.getElementById('searchInput').value.trim();
  const department = document.getElementById('departmentFilter').value;
  const status = document.getElementById('statusFilter').value;

  try {
    const result = await EmployeeAPI.getAll({ search, department, status });

    if (!result.success) {
      showToast(result.message || 'Failed to load employees.', 'error');
      grid.innerHTML = renderEmptyState('Something went wrong', 'Could not load employees. Please try again.');
      return;
    }

    currentEmployees = result.data.employees;
    renderEmployeeGrid(currentEmployees);
  } catch (err) {
    showToast('Network error: could not reach the server.', 'error');
    grid.innerHTML = renderEmptyState('Connection error', 'Please check your connection and try again.');
  }
}

function renderEmployeeGrid(employees) {
  const grid = document.getElementById('employeeGrid');

  if (!employees || employees.length === 0) {
    grid.innerHTML = renderEmptyState(
      'No employees found',
      'Try adjusting your search or filters, or add a new employee.'
    );
    return;
  }

  grid.innerHTML = employees.map(renderEmployeeCard).join('');

  // Bind edit/delete buttons for each rendered card.
  grid.querySelectorAll('[data-edit-id]').forEach((btn) => {
    btn.addEventListener('click', () => openEditModal(Number(btn.dataset.editId)));
  });
  grid.querySelectorAll('[data-delete-id]').forEach((btn) => {
    btn.addEventListener('click', () => openDeleteConfirm(Number(btn.dataset.deleteId)));
  });
}

function renderEmptyState(title, subtitle) {
  return `
    <div class="empty-state">
      <div class="empty-icon"><i class="fa-solid fa-inbox"></i></div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(subtitle)}</p>
    </div>
  `;
}

function renderEmployeeCard(emp) {
  return `
    <div class="employee-card glass">
      <div class="employee-card-top">
        <div class="avatar">${initials(emp.firstName, emp.lastName)}</div>
        <div>
          <div class="employee-name">${escapeHtml(emp.firstName)} ${escapeHtml(emp.lastName)}</div>
          <div class="employee-title">${escapeHtml(emp.jobTitle)}</div>
        </div>
      </div>
      <div class="employee-card-body">
        <div class="row"><i class="fa-solid fa-envelope"></i> <strong>${escapeHtml(emp.email)}</strong></div>
        <div class="row"><i class="fa-solid fa-phone"></i> ${escapeHtml(emp.phone)}</div>
        <div class="row"><i class="fa-solid fa-building"></i> ${escapeHtml(emp.department)}</div>
        <div class="row"><i class="fa-solid fa-sack-dollar"></i> ${formatCurrency(emp.salary)} / yr</div>
        <div class="row"><i class="fa-solid fa-calendar"></i> Joined ${formatDate(emp.joiningDate)}</div>
        <div class="row"><span class="badge ${statusBadgeClass(emp.status)}">${escapeHtml(emp.status)}</span></div>
      </div>
      <div class="employee-card-footer">
        <button class="btn btn-outline btn-sm" data-edit-id="${emp.id}"><i class="fa-solid fa-pen"></i> Edit</button>
        <button class="btn btn-danger btn-sm" data-delete-id="${emp.id}"><i class="fa-solid fa-trash"></i> Delete</button>
      </div>
    </div>
  `;
}

/* ============================================================
   DASHBOARD STATS
   ============================================================ */
async function loadDashboardStats() {
  const statsGrid = document.getElementById('statsGrid');
  statsGrid.innerHTML = `
    <div class="skeleton-card"></div>
    <div class="skeleton-card"></div>
    <div class="skeleton-card"></div>
    <div class="skeleton-card"></div>
  `;

  try {
    const result = await EmployeeAPI.getStats();
    if (!result.success) {
      showToast(result.message || 'Failed to load dashboard stats.', 'error');
      return;
    }

    const { totalEmployees, activeCount, onLeaveCount, avgSalary, departmentBreakdown } = result.data;

    statsGrid.innerHTML = `
      <div class="stat-card glass">
        <div class="stat-icon blue"><i class="fa-solid fa-users"></i></div>
        <div class="stat-info">
          <div class="stat-value">${totalEmployees}</div>
          <div class="stat-label">Total Employees</div>
        </div>
      </div>
      <div class="stat-card glass">
        <div class="stat-icon green"><i class="fa-solid fa-user-check"></i></div>
        <div class="stat-info">
          <div class="stat-value">${activeCount}</div>
          <div class="stat-label">Active Employees</div>
        </div>
      </div>
      <div class="stat-card glass">
        <div class="stat-icon orange"><i class="fa-solid fa-user-clock"></i></div>
        <div class="stat-info">
          <div class="stat-value">${onLeaveCount}</div>
          <div class="stat-label">On Leave</div>
        </div>
      </div>
      <div class="stat-card glass">
        <div class="stat-icon pink"><i class="fa-solid fa-sack-dollar"></i></div>
        <div class="stat-info">
          <div class="stat-value">${formatCurrency(avgSalary)}</div>
          <div class="stat-label">Average Salary</div>
        </div>
      </div>
    `;

    renderDeptBreakdown(departmentBreakdown, totalEmployees);
  } catch (err) {
    showToast('Network error: could not load dashboard stats.', 'error');
  }
}

function renderDeptBreakdown(breakdown, total) {
  const container = document.getElementById('deptBreakdown');
  const entries = Object.entries(breakdown || {});

  if (entries.length === 0) {
    container.innerHTML = `<p style="color:var(--color-text-muted); font-size:0.9rem;">No data available yet.</p>`;
    return;
  }

  container.innerHTML = entries
    .sort((a, b) => b[1] - a[1])
    .map(([dept, count]) => {
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return `
        <div class="dept-row">
          <span class="dept-name">${escapeHtml(dept)}</span>
          <div class="dept-bar-track"><div class="dept-bar-fill" style="width:${pct}%"></div></div>
          <span class="dept-count">${count}</span>
        </div>
      `;
    })
    .join('');
}

/* ============================================================
   ADD / EDIT MODAL
   ============================================================ */
function bindModalEvents() {
  document.getElementById('modalCloseBtn').addEventListener('click', () => closeModal('employeeModalOverlay'));
  document.getElementById('modalCancelBtn').addEventListener('click', () => closeModal('employeeModalOverlay'));
  document.getElementById('employeeModalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'employeeModalOverlay') closeModal('employeeModalOverlay');
  });

  document.getElementById('confirmCancelBtn').addEventListener('click', () => closeModal('confirmModalOverlay'));
  document.getElementById('confirmModalOverlay').addEventListener('click', (e) => {
    if (e.target.id === 'confirmModalOverlay') closeModal('confirmModalOverlay');
  });
  document.getElementById('confirmDeleteBtn').addEventListener('click', handleConfirmedDelete);
}

function openAddModal() {
  isEditMode = false;
  document.getElementById('modalTitle').textContent = 'Add New Employee';
  document.getElementById('modalSubmitText').textContent = 'Save Employee';
  document.getElementById('employeeForm').reset();
  document.getElementById('employeeId').value = '';
  clearFormErrors();
  openModal('employeeModalOverlay');
}

function openEditModal(id) {
  const emp = currentEmployees.find((e) => e.id === id);
  if (!emp) {
    showToast('Employee not found in the current list.', 'error');
    return;
  }

  isEditMode = true;
  document.getElementById('modalTitle').textContent = 'Edit Employee';
  document.getElementById('modalSubmitText').textContent = 'Update Employee';
  clearFormErrors();

  document.getElementById('employeeId').value = emp.id;
  document.getElementById('firstName').value = emp.firstName;
  document.getElementById('lastName').value = emp.lastName;
  document.getElementById('email').value = emp.email;
  document.getElementById('phone').value = emp.phone;
  document.getElementById('department').value = emp.department;
  document.getElementById('jobTitle').value = emp.jobTitle;
  document.getElementById('salary').value = emp.salary;
  document.getElementById('joiningDate').value = emp.joiningDate;
  document.getElementById('status').value = emp.status;

  openModal('employeeModalOverlay');
}

/* ============================================================
   FORM SUBMISSION (Create / Update)
   ============================================================ */
function bindFormSubmit() {
  document.getElementById('employeeForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFormErrors();

    const payload = {
      firstName: document.getElementById('firstName').value.trim(),
      lastName: document.getElementById('lastName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      department: document.getElementById('department').value,
      jobTitle: document.getElementById('jobTitle').value.trim(),
      salary: document.getElementById('salary').value,
      joiningDate: document.getElementById('joiningDate').value,
      status: document.getElementById('status').value,
    };

    const id = document.getElementById('employeeId').value;
    const submitBtn = document.getElementById('modalSubmitBtn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Saving...`;

    try {
      const result = isEditMode ? await EmployeeAPI.update(id, payload) : await EmployeeAPI.create(payload);

      if (!result.success) {
        renderFormErrors(result.errors);
        showToast(result.message || 'Please fix the errors and try again.', 'error');
        return;
      }

      showToast(result.message, 'success');
      closeModal('employeeModalOverlay');
      loadEmployees();
      loadDashboardStats();
    } catch (err) {
      showToast('Network error: could not save employee.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i class="fa-solid fa-check"></i> <span id="modalSubmitText">${
        isEditMode ? 'Update Employee' : 'Save Employee'
      }</span>`;
    }
  });
}

/* ============================================================
   DELETE CONFIRMATION
   ============================================================ */
function openDeleteConfirm(id) {
  const emp = currentEmployees.find((e) => e.id === id);
  pendingDeleteId = id;
  document.getElementById('confirmMessage').textContent = emp
    ? `Are you sure you want to delete ${emp.firstName} ${emp.lastName}? This action cannot be undone.`
    : 'This action cannot be undone. Are you sure you want to delete this employee record?';
  openModal('confirmModalOverlay');
}

async function handleConfirmedDelete() {
  if (!pendingDeleteId) return;

  const btn = document.getElementById('confirmDeleteBtn');
  btn.disabled = true;
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Deleting...`;

  try {
    const result = await EmployeeAPI.remove(pendingDeleteId);
    if (!result.success) {
      showToast(result.message || 'Failed to delete employee.', 'error');
      return;
    }
    showToast(result.message, 'success');
    closeModal('confirmModalOverlay');
    loadEmployees();
    loadDashboardStats();
  } catch (err) {
    showToast('Network error: could not delete employee.', 'error');
  } finally {
    pendingDeleteId = null;
    btn.disabled = false;
    btn.innerHTML = `<i class="fa-solid fa-trash"></i> Delete`;
  }
}
