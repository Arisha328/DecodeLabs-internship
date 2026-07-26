/* =========================================================
   FLOW — Premium Task Manager
   Vanilla JS application logic
   Author: built for Arch Technologies Internship — Task 2
   ========================================================= */

(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. CONSTANTS & STATE
  --------------------------------------------------------- */
  const STORAGE_KEYS = {
    TASKS: 'flow_tasks',
    THEME: 'flow_theme',
    FILTER: 'flow_active_filter',
    CATEGORY: 'flow_active_category',
  };

  const QUOTES = [
    "Small steps every day lead to big change.",
    "Done is better than perfect.",
    "Focus on progress, not perfection.",
    "You don't have to see the whole staircase, just take the first step.",
    "Discipline is choosing between what you want now and what you want most.",
    "A little progress each day adds up to big results.",
    "The secret of getting ahead is getting started.",
    "Productivity is never an accident. It's the result of a commitment to excellence.",
    "Clear mind, clear list, clear day.",
    "One task at a time builds the life you want.",
  ];

  const CATEGORY_META = {
    personal: { label: 'Personal', icon: 'bi-person' },
    work: { label: 'Work', icon: 'bi-briefcase' },
    study: { label: 'Study', icon: 'bi-mortarboard' },
    health: { label: 'Health', icon: 'bi-heart-pulse' },
    shopping: { label: 'Shopping', icon: 'bi-bag' },
  };

  const PRIORITY_META = {
    high: { label: 'High', order: 0 },
    medium: { label: 'Medium', order: 1 },
    low: { label: 'Low', order: 2 },
  };

  // Application state — single source of truth in memory (mirrored to localStorage)
  let state = {
    tasks: [],
    activeFilter: 'all',       // all | today | pending | completed | high
    activeCategory: null,      // null | personal | work | study | health | shopping
    searchTerm: '',
    theme: 'light',
  };

  let taskPendingDeleteId = null;

  /* ---------------------------------------------------------
     2. DOM REFERENCES
  --------------------------------------------------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const el = {
    loader: $('#appLoader'),
    taskList: $('#taskList'),
    emptyState: $('#emptyState'),
    emptyStateTitle: $('#emptyStateTitle'),
    emptyStateText: $('#emptyStateText'),
    searchInput: $('#searchInput'),
    filterTabs: $('#filterTabs'),
    filterNav: $('#filterNav'),
    categoryNav: $('#categoryNav'),
    visibleCount: $('#visibleCount'),
    heroDate: $('#heroDate'),
    heroGreeting: $('#heroGreeting'),
    motivationalQuote: $('#motivationalQuote'),
    focusRingProgress: $('#focusRingProgress'),
    focusRingPercent: $('#focusRingPercent'),
    overallProgressFill: $('#overallProgressFill'),
    overallProgressPercent: $('#overallProgressPercent'),
    sidebarProgressFill: $('#sidebarProgressFill'),
    sidebarPercent: $('#sidebarPercent'),
    statToday: $('#statToday'),
    statPending: $('#statPending'),
    statCompleted: $('#statCompleted'),
    statHigh: $('#statHigh'),
    themeToggle: $('#themeToggle'),
    themeToggleLabel: $('#themeToggleLabel'),
    themeToggleMobile: $('#themeToggleMobile'),
    backToTop: $('#backToTop'),
    toastContainer: $('#toastContainer'),
    footerYear: $('#footerYear'),

    // form
    taskForm: $('#taskForm'),
    taskModalTitle: $('#taskModalTitle'),
    taskId: $('#taskId'),
    taskTitle: $('#taskTitle'),
    taskDescription: $('#taskDescription'),
    taskDueDate: $('#taskDueDate'),
    taskPriority: $('#taskPriority'),
    confirmDeleteBtn: $('#confirmDeleteBtn'),
  };

  const taskModal = new bootstrap.Modal($('#taskModal'));
  const deleteModal = new bootstrap.Modal($('#deleteModal'));
  const shortcutsModal = new bootstrap.Modal($('#shortcutsModal'));

  /* ---------------------------------------------------------
     3. UTILITIES
  --------------------------------------------------------- */
  function uid() {
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function todayISO() {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 10);
  }

  function formatDateLabel(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.round((date - today) / 86400000);

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function isOverdue(task) {
    if (!task.dueDate || task.completed) return false;
    return task.dueDate < todayISO();
  }

  function debounce(fn, delay) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(null, args), delay);
    };
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ---------------------------------------------------------
     4. LOCAL STORAGE (persistence layer)
  --------------------------------------------------------- */
  function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error('Failed to parse stored tasks', e);
      return null;
    }
  }

  function saveTheme() { localStorage.setItem(STORAGE_KEYS.THEME, state.theme); }
  function saveFilterState() {
    localStorage.setItem(STORAGE_KEYS.FILTER, state.activeFilter);
    localStorage.setItem(STORAGE_KEYS.CATEGORY, state.activeCategory || '');
  }

  function seedSampleTasks() {
    const today = todayISO();
    return [
      {
        id: uid(), title: 'Submit Task 2 — To-Do App', description: 'Final polish, push to GitHub and submit the internship link.',
        dueDate: today, priority: 'high', category: 'work', completed: false, createdAt: new Date().toISOString(), completedAt: null,
      },
      {
        id: uid(), title: 'Review React fundamentals', description: 'Go through hooks and component lifecycle notes.',
        dueDate: today, priority: 'medium', category: 'study', completed: false, createdAt: new Date().toISOString(), completedAt: null,
      },
      {
        id: uid(), title: 'Morning run', description: '30 minutes, easy pace.',
        dueDate: today, priority: 'low', category: 'health', completed: true, createdAt: new Date().toISOString(), completedAt: new Date().toISOString(),
      },
      {
        id: uid(), title: 'Buy groceries', description: 'Milk, eggs, fruit, coffee.',
        dueDate: '', priority: 'low', category: 'shopping', completed: false, createdAt: new Date().toISOString(), completedAt: null,
      },
      {
        id: uid(), title: 'Call landlord about lease', description: '',
        dueDate: '', priority: 'medium', category: 'personal', completed: false, createdAt: new Date().toISOString(), completedAt: null,
      },
    ];
  }

  /* ---------------------------------------------------------
     5. TASK CRUD OPERATIONS
  --------------------------------------------------------- */
  function addTask(data) {
    const task = {
      id: uid(),
      title: data.title.trim(),
      description: (data.description || '').trim(),
      dueDate: data.dueDate || '',
      priority: data.priority,
      category: data.category,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    state.tasks.unshift(task);
    persistAndRender();
    showToast('Task added', `"${task.title}" was added to your list.`, 'success');
  }

  function editTask(id, data) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.title = data.title.trim();
    task.description = (data.description || '').trim();
    task.dueDate = data.dueDate || '';
    task.priority = data.priority;
    task.category = data.category;
    persistAndRender();
    showToast('Task updated', `"${task.title}" was saved.`, 'success');
  }

  function deleteTask(id) {
    const task = state.tasks.find((t) => t.id === id);
    const card = document.querySelector(`.task-card[data-id="${id}"]`);
    if (card) {
      card.classList.add('removing');
      setTimeout(() => {
        state.tasks = state.tasks.filter((t) => t.id !== id);
        persistAndRender();
        if (task) showToast('Task deleted', `"${task.title}" was removed.`, 'danger');
      }, 240);
    } else {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      persistAndRender();
    }
  }

  function toggleComplete(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;
    persistAndRender();
    if (task.completed) {
      showToast('Nice work!', `"${task.title}" marked complete.`, 'success');
    } else {
      showToast('Task reopened', `"${task.title}" moved back to pending.`, 'info');
    }
  }

  function persistAndRender() {
    saveTasks();
    render();
  }

  /* ---------------------------------------------------------
     6. FILTERING
  --------------------------------------------------------- */
  function getFilteredTasks() {
    const today = todayISO();
    let list = [...state.tasks];

    switch (state.activeFilter) {
      case 'today':
        list = list.filter((t) => t.dueDate === today);
        break;
      case 'pending':
        list = list.filter((t) => !t.completed);
        break;
      case 'completed':
        list = list.filter((t) => t.completed);
        break;
      case 'high':
        list = list.filter((t) => t.priority === 'high');
        break;
      default:
        break; // 'all'
    }

    if (state.activeCategory) {
      list = list.filter((t) => t.category === state.activeCategory);
    }

    if (state.searchTerm.trim()) {
      const term = state.searchTerm.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          (t.description && t.description.toLowerCase().includes(term))
      );
    }

    // Sort: incomplete first, then by priority, then by due date presence
    list.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      if (PRIORITY_META[a.priority].order !== PRIORITY_META[b.priority].order) {
        return PRIORITY_META[a.priority].order - PRIORITY_META[b.priority].order;
      }
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    });

    return list;
  }

  /* ---------------------------------------------------------
     7. RENDERING
  --------------------------------------------------------- */
  function render() {
    renderStats();
    renderCounts();
    renderTaskList();
    renderProgress();
  }

  function renderStats() {
    const today = todayISO();
    const todays = state.tasks.filter((t) => t.dueDate === today).length;
    const pending = state.tasks.filter((t) => !t.completed).length;
    const completed = state.tasks.filter((t) => t.completed).length;
    const high = state.tasks.filter((t) => t.priority === 'high' && !t.completed).length;

    el.statToday.textContent = todays;
    el.statPending.textContent = pending;
    el.statCompleted.textContent = completed;
    el.statHigh.textContent = high;
  }

  function renderCounts() {
    const today = todayISO();
    const total = state.tasks.length;
    const todayCount = state.tasks.filter((t) => t.dueDate === today).length;
    const pendingCount = state.tasks.filter((t) => !t.completed).length;
    const completedCount = state.tasks.filter((t) => t.completed).length;
    const highCount = state.tasks.filter((t) => t.priority === 'high').length;

    $('#countAll').textContent = total;
    $('#countToday').textContent = todayCount;
    $('#countPending').textContent = pendingCount;
    $('#countCompleted').textContent = completedCount;
    $('#countHigh').textContent = highCount;

    Object.keys(CATEGORY_META).forEach((cat) => {
      const count = state.tasks.filter((t) => t.category === cat).length;
      const target = $(`#count${cat.charAt(0).toUpperCase() + cat.slice(1)}`);
      if (target) target.textContent = count;
    });
  }

  function renderProgress() {
    const today = todayISO();
    const todaysTasks = state.tasks.filter((t) => t.dueDate === today);
    const todaysDone = todaysTasks.filter((t) => t.completed).length;
    const todayPct = todaysTasks.length ? Math.round((todaysDone / todaysTasks.length) * 100) : 0;

    const circumference = 2 * Math.PI * 52;
    const offset = circumference - (todayPct / 100) * circumference;
    el.focusRingProgress.style.strokeDasharray = circumference;
    el.focusRingProgress.style.strokeDashoffset = offset;
    el.focusRingPercent.textContent = todayPct + '%';
    el.sidebarPercent.textContent = todayPct + '%';
    el.sidebarProgressFill.style.width = todayPct + '%';

    const totalCount = state.tasks.length;
    const doneCount = state.tasks.filter((t) => t.completed).length;
    const overallPct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
    el.overallProgressFill.style.width = overallPct + '%';
    el.overallProgressPercent.textContent = overallPct;
  }

  function renderTaskList() {
    const list = getFilteredTasks();
    el.visibleCount.textContent = list.length;

    if (list.length === 0) {
      el.taskList.innerHTML = '';
      el.emptyState.classList.remove('d-none');
      configureEmptyState();
      return;
    }
    el.emptyState.classList.add('d-none');

    el.taskList.innerHTML = list.map(taskCardTemplate).join('');
  }

  function configureEmptyState() {
    if (state.searchTerm.trim()) {
      el.emptyStateTitle.textContent = 'No matches found';
      el.emptyStateText.textContent = `Nothing matches "${state.searchTerm.trim()}". Try a different search.`;
    } else if (state.activeFilter === 'completed') {
      el.emptyStateTitle.textContent = 'No completed tasks yet';
      el.emptyStateText.textContent = 'Finish a task and it will show up here.';
    } else if (state.activeFilter === 'today') {
      el.emptyStateTitle.textContent = 'Nothing due today';
      el.emptyStateText.textContent = 'Enjoy the clear schedule, or plan ahead.';
    } else if (state.activeFilter === 'high') {
      el.emptyStateTitle.textContent = 'No high priority tasks';
      el.emptyStateText.textContent = 'You are on top of the urgent things.';
    } else {
      el.emptyStateTitle.textContent = 'Nothing here yet';
      el.emptyStateText.textContent = "Add a task and it'll show up in this space.";
    }
  }

  function taskCardTemplate(task) {
    const cat = CATEGORY_META[task.category] || CATEGORY_META.personal;
    const overdue = isOverdue(task);
    const dueLabel = task.dueDate ? formatDateLabel(task.dueDate) : '';

    return `
      <article class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}" data-priority="${task.priority}">
        <button class="task-check ${task.completed ? 'checked' : ''}" data-action="toggle" aria-label="Toggle complete">
          <i class="bi bi-check-lg"></i>
        </button>
        <div class="task-body">
          <p class="task-title">${escapeHtml(task.title)}</p>
          ${task.description ? `<p class="task-desc">${escapeHtml(task.description)}</p>` : ''}
          <div class="task-meta">
            <span class="badge-chip badge-priority-${task.priority}"><i class="bi bi-flag-fill"></i> ${PRIORITY_META[task.priority].label}</span>
            <span class="badge-chip badge-category"><i class="bi ${cat.icon}"></i> ${cat.label}</span>
            ${dueLabel ? `<span class="badge-chip badge-due ${overdue ? 'overdue' : ''}"><i class="bi bi-calendar-event"></i> ${dueLabel}${overdue ? ' · overdue' : ''}</span>` : ''}
          </div>
        </div>
        <div class="task-actions">
          <button class="task-icon-btn" data-action="edit" aria-label="Edit task"><i class="bi bi-pencil"></i></button>
          <button class="task-icon-btn danger" data-action="delete" aria-label="Delete task"><i class="bi bi-trash3"></i></button>
        </div>
      </article>
    `;
  }

  /* ---------------------------------------------------------
     8. TOASTS
  --------------------------------------------------------- */
  function showToast(title, message, type = 'info') {
    const iconMap = { success: 'bi-check-circle-fill', danger: 'bi-exclamation-circle-fill', info: 'bi-info-circle-fill' };
    const wrapper = document.createElement('div');
    wrapper.className = `toast toast-${type}`;
    wrapper.setAttribute('role', 'status');
    wrapper.setAttribute('aria-live', 'polite');
    wrapper.innerHTML = `
      <div class="toast-body">
        <i class="bi ${iconMap[type]}"></i>
        <div class="flex-grow-1">
          <strong class="d-block">${escapeHtml(title)}</strong>
          <span class="small">${escapeHtml(message)}</span>
        </div>
        <button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="toast"></button>
      </div>`;
    el.toastContainer.appendChild(wrapper);
    const toast = new bootstrap.Toast(wrapper, { delay: 3200 });
    toast.show();
    wrapper.addEventListener('hidden.bs.toast', () => wrapper.remove());
  }

  /* ---------------------------------------------------------
     9. MODAL / FORM HANDLING
  --------------------------------------------------------- */
  function openAddModal() {
    el.taskForm.reset();
    el.taskForm.classList.remove('was-validated');
    el.taskId.value = '';
    el.taskModalTitle.textContent = 'New task';
    $('#taskFormSubmit').innerHTML = '<i class="bi bi-check2"></i> Save task';
    $('#catPersonal').checked = true;
    taskModal.show();
    setTimeout(() => el.taskTitle.focus(), 300);
  }

  function openEditModal(id) {
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return;
    el.taskForm.classList.remove('was-validated');
    el.taskId.value = task.id;
    el.taskModalTitle.textContent = 'Edit task';
    $('#taskFormSubmit').innerHTML = '<i class="bi bi-check2"></i> Update task';
    el.taskTitle.value = task.title;
    el.taskDescription.value = task.description;
    el.taskDueDate.value = task.dueDate;
    el.taskPriority.value = task.priority;
    const catInput = $(`#cat${task.category.charAt(0).toUpperCase() + task.category.slice(1)}`);
    if (catInput) catInput.checked = true;
    taskModal.show();
    setTimeout(() => el.taskTitle.focus(), 300);
  }

  function handleFormSubmit(evt) {
    evt.preventDefault();
    if (!el.taskForm.checkValidity()) {
      el.taskForm.classList.add('was-validated');
      return;
    }
    const category = document.querySelector('input[name="taskCategory"]:checked').value;
    const data = {
      title: el.taskTitle.value,
      description: el.taskDescription.value,
      dueDate: el.taskDueDate.value,
      priority: el.taskPriority.value,
      category,
    };

    const id = el.taskId.value;
    if (id) {
      editTask(id, data);
    } else {
      addTask(data);
    }
    taskModal.hide();
  }

  function openDeleteModal(id) {
    taskPendingDeleteId = id;
    deleteModal.show();
  }

  /* ---------------------------------------------------------
     10. FILTER / SEARCH / CATEGORY EVENTS
  --------------------------------------------------------- */
  function setFilter(filter) {
    state.activeFilter = filter;
    state.activeCategory = null;
    saveFilterState();
    syncFilterUI();
    render();
  }

  function setCategory(category) {
    state.activeCategory = state.activeCategory === category ? null : category;
    saveFilterState();
    syncFilterUI();
    render();
  }

  function syncFilterUI() {
    $$('.nav-link-item[data-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === state.activeFilter && !state.activeCategory);
    });
    $$('.nav-link-item[data-category]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.category === state.activeCategory);
    });
    $$('.filter-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === state.activeFilter && !state.activeCategory);
    });
  }

  /* ---------------------------------------------------------
     11. THEME
  --------------------------------------------------------- */
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme();
    const icon = theme === 'dark' ? 'bi-sun' : 'bi-moon-stars';
    const label = theme === 'dark' ? 'Light mode' : 'Dark mode';
    el.themeToggle.querySelector('i').className = `bi ${icon}`;
    el.themeToggleLabel.textContent = label;
    el.themeToggleMobile.querySelector('i').className = `bi ${icon}`;
  }

  function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  }

  /* ---------------------------------------------------------
     12. HERO (date + greeting + quote)
  --------------------------------------------------------- */
  function renderHero() {
    const now = new Date();
    el.heroDate.textContent = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

    const hour = now.getHours();
    let greeting = 'Good evening, let\'s wrap up strong.';
    if (hour < 12) greeting = "Good morning, let's get things done.";
    else if (hour < 18) greeting = 'Good afternoon, keep the momentum going.';
    el.heroGreeting.textContent = greeting;

    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    el.motivationalQuote.textContent = `"${quote}"`;
  }

  /* ---------------------------------------------------------
     13. EVENT WIRING
  --------------------------------------------------------- */
  function wireEvents() {
    // Add task triggers
    $('#sidebarAddBtn').addEventListener('click', openAddModal);
    $('#topbarAddBtn').addEventListener('click', openAddModal);
    $('#fabAddBtn').addEventListener('click', openAddModal);
    $('#emptyStateAddBtn').addEventListener('click', openAddModal);

    // Form submit
    el.taskForm.addEventListener('submit', handleFormSubmit);

    // Delegate task list clicks (toggle / edit / delete)
    el.taskList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const card = btn.closest('.task-card');
      const id = card.dataset.id;
      const action = btn.dataset.action;
      if (action === 'toggle') toggleComplete(id);
      if (action === 'edit') openEditModal(id);
      if (action === 'delete') openDeleteModal(id);
    });

    // Confirm delete
    el.confirmDeleteBtn.addEventListener('click', () => {
      if (taskPendingDeleteId) {
        deleteTask(taskPendingDeleteId);
        taskPendingDeleteId = null;
      }
      deleteModal.hide();
    });

    // Filter nav (sidebar)
    el.filterNav.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (btn) setFilter(btn.dataset.filter);
    });

    // Category nav (sidebar)
    el.categoryNav.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (btn) setCategory(btn.dataset.category);
    });

    // Filter tabs (main content)
    el.filterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (btn) setFilter(btn.dataset.filter);
    });

    // Search
    const debouncedSearch = debounce((val) => {
      state.searchTerm = val;
      renderTaskList();
    }, 200);
    el.searchInput.addEventListener('input', (e) => debouncedSearch(e.target.value));

    // Theme toggles
    el.themeToggle.addEventListener('click', toggleTheme);
    el.themeToggleMobile.addEventListener('click', toggleTheme);

    // Back to top
    window.addEventListener('scroll', () => {
      if (window.scrollY > 320) el.backToTop.classList.remove('d-none');
      else el.backToTop.classList.add('d-none');
    });
    el.backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === '/' && !typing) {
        e.preventDefault();
        el.searchInput.focus();
      } else if ((e.key === 'n' || e.key === 'N') && !typing) {
        e.preventDefault();
        openAddModal();
      } else if ((e.key === 'd' || e.key === 'D') && !typing) {
        e.preventDefault();
        toggleTheme();
      } else if (e.key === '?' && !typing) {
        e.preventDefault();
        shortcutsModal.show();
      } else if (e.key === 'Escape' && typing && tag === 'INPUT' && document.activeElement === el.searchInput) {
        el.searchInput.value = '';
        state.searchTerm = '';
        renderTaskList();
        el.searchInput.blur();
      }
    });
  }

  /* ---------------------------------------------------------
     14. INIT
  --------------------------------------------------------- */
  function init() {
    // Load persisted state
    const storedTasks = loadTasks();
    state.tasks = storedTasks && storedTasks.length ? storedTasks : seedSampleTasks();
    if (!storedTasks) saveTasks();

    state.theme = localStorage.getItem(STORAGE_KEYS.THEME) ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    state.activeFilter = localStorage.getItem(STORAGE_KEYS.FILTER) || 'all';
    state.activeCategory = localStorage.getItem(STORAGE_KEYS.CATEGORY) || null;

    applyTheme(state.theme);
    renderHero();
    syncFilterUI();
    render();
    wireEvents();
    el.footerYear.textContent = new Date().getFullYear();

    // Hide loader after a short, deliberate delay for a premium feel
    setTimeout(() => {
      el.loader.classList.add('hidden');
    }, 550);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
