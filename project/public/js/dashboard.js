document.addEventListener('DOMContentLoaded', async () => {
  const user = await DLRequireAuth();
  if (!user) return;

  const initials = DLInitials(user.name);
  document.querySelectorAll('[data-user-initials]').forEach((el) => (el.textContent = initials));
  document.querySelectorAll('[data-user-name]').forEach((el) => (el.textContent = user.name));
  document.querySelectorAll('[data-user-firstname]').forEach((el) => (el.textContent = user.name.split(' ')[0]));
  document.querySelectorAll('[data-user-email]').forEach((el) => (el.textContent = user.email));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const greetEl = document.getElementById('greeting');
  if (greetEl) greetEl.textContent = greeting + ', ' + user.name.split(' ')[0] + '.';

  const created = new Date(user.createdAt);
  const updated = new Date(user.updatedAt);
  const memberSinceEl = document.getElementById('member-since');
  if (memberSinceEl) {
    memberSinceEl.textContent = created.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  }

  const daysActive = Math.max(1, Math.round((Date.now() - created.getTime()) / 86400000));
  const daysActiveEl = document.getElementById('stat-days-active');
  if (daysActiveEl) daysActiveEl.textContent = daysActive;

  const lastUpdateEl = document.getElementById('stat-last-update');
  if (lastUpdateEl) {
    const diffMin = Math.max(1, Math.round((Date.now() - updated.getTime()) / 60000));
    lastUpdateEl.textContent = diffMin < 60 ? diffMin + 'm ago' : diffMin < 1440 ? Math.round(diffMin / 60) + 'h ago' : Math.round(diffMin / 1440) + 'd ago';
  }

  // Recent activity — built from real account timestamps (no fabricated backend events)
  const activityList = document.getElementById('activity-list');
  if (activityList) {
    const items = [
      { icon: 'login', title: 'Signed in to your account', time: 'Just now' },
      { icon: 'shield', title: 'Session verified with JWT', time: 'Just now' },
      { icon: 'user', title: 'Profile last updated', time: updated.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) },
      { icon: 'spark', title: 'Account created', time: created.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) }
    ];
    activityList.innerHTML = items.map((it) => renderActivity(it)).join('');
  }

  document.querySelectorAll('[data-logout]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      btn.classList.add('btn-loading');
      await DLLogout();
    });
  });

  function renderActivity(item) {
    const icons = {
      login: '<path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" stroke-linecap="round" stroke-linejoin="round"/>',
      shield: '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" stroke-linecap="round" stroke-linejoin="round"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke-linecap="round"/>',
      spark: '<path d="M12 2l1.8 5.6L19 9l-5.2 1.4L12 16l-1.8-5.6L5 9l5.2-1.4L12 2z" stroke-linejoin="round"/>'
    };
    return (
      '<div class="activity-item">' +
        '<div class="activity-dot"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">' + icons[item.icon] + '</svg></div>' +
        '<div class="activity-body"><div class="title">' + escapeHtml(item.title) + '</div><div class="meta">' + escapeHtml(item.time) + '</div></div>' +
      '</div>'
    );
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
});
