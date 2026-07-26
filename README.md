# Flow — Premium Task Manager

> **Task 2 — Web Development Internship, Arch Technologies**
> A production-grade, portfolio-quality to-do list web app built with HTML5, CSS3, Bootstrap 5 and vanilla JavaScript — designed to feel like a real commercial product (Microsoft To Do / TickTick / Todoist / Notion Tasks), not a classroom exercise.

---

## 🌟 Project Description

Flow is a fully client-side productivity dashboard for planning, prioritizing and completing daily tasks. It combines a glassmorphic, dual-theme interface with a complete task-management engine: creation, editing, deletion, completion tracking, due dates, priorities, categories, live search, multi-filter views, and full persistence through the browser's Local Storage — so nothing is ever lost on refresh.

Every interaction — adding a task, checking it off, switching themes, filtering by category — is backed by smooth, deliberate motion and instant visual feedback (toast notifications, animated progress rings, animated cards), aiming for the polish of an established SaaS product rather than a static assignment.

The app runs entirely in the browser. **No build step, no server, no dependencies to install** — just open `index.html`.

---

## ✨ Features

### Core (internship requirements)
- ✅ **Add Task** — modal form with title, description, due date, priority and category
- ✅ **Edit Task** — same modal pre-filled, updates in place
- ✅ **Delete Task** — with a confirmation dialog to prevent accidental loss
- ✅ **Local Storage** — tasks, theme, and active filter all persist across refreshes

### Task management
- Mark complete / undo (reopen) with one click
- Priority levels: **High / Medium / Low**, each with a distinct color and left-border accent
- Categories: **Personal, Work, Study, Health, Shopping**
- Due dates with smart labels (*Today*, *Tomorrow*, *Yesterday*, or a formatted date) and an **overdue** indicator
- Optional task description

### Views & filtering
- Filter tabs: **All, Today, Pending, Completed, High priority**
- Category shortcuts in the sidebar with live counts
- Live **search** across title and description (debounced, keyboard shortcut `/`)
- Smart sort: incomplete tasks first, then by priority, then by due date

### Dashboard & landing experience
- Personalized greeting that adapts to the time of day
- Animated **focus ring** showing today's completion percentage
- Stat cards: Today's tasks, Pending, Completed, High priority
- Rotating motivational quote
- Overall progress bar with live completion %
- Professional footer

### UI / UX polish
- **Glassmorphism** design language (frosted surfaces, soft shadows, blurred layers)
- **Dark mode & light mode**, manual toggle + respects system preference on first load
- Fully responsive: desktop, laptop, tablet and mobile (sidebar becomes an off-canvas drawer on small screens)
- Floating **Add Task** button
- Toast notifications for every action (add / edit / delete / complete)
- Loading screen on first paint
- Empty-state illustration with contextual messaging per filter
- Back-to-top button
- Keyboard shortcuts: `N` new task, `/` search, `D` toggle theme, `Esc` clear search, `?` shortcut help
- Confirmation modal before every delete
- Auto-save — every change is written to Local Storage immediately, no save button required

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 (custom properties / design tokens), Bootstrap 5.3 (grid, modal, offcanvas, toast primitives) |
| Behavior | Vanilla JavaScript (ES6+, no frameworks) |
| Icons | Bootstrap Icons |
| Fonts | Space Grotesk (display) + Inter (body) via Google Fonts |
| Persistence | Browser Local Storage API |

No build tools, bundlers, or package managers are required — everything is loaded via CDN and plain files.

---

## 🚀 Installation & Running Locally

1. **Download / clone** this project folder.
2. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari) — double-click it, or:
   ```bash
   # optional: serve locally instead of opening the file directly
   npx serve .
   # or
   python3 -m http.server 5500
   ```
3. That's it — the app loads instantly with sample tasks pre-seeded on first run, and your own data persists after that in Local Storage.

No API keys, `.env` files, or installation steps are needed.

---

## 📁 Folder Structure

```
todo-app/
├── index.html          # App shell: sidebar, topbar, dashboard, modals, toasts
├── css/
│   └── style.css       # Design tokens, theming (light/dark), components, responsive rules
├── js/
│   └── app.js           # State management, CRUD logic, rendering, events, Local Storage
├── assets/               # Reserved for any static image/icon assets
└── README.md            # This file
```

### Code organization inside `app.js`
The script is organized into clearly commented sections:
1. Constants & state
2. DOM references
3. Utilities (id generation, date formatting, debounce, escaping)
4. Local Storage persistence layer
5. Task CRUD operations
6. Filtering logic
7. Rendering (stats, counts, task list, progress)
8. Toast notifications
9. Modal / form handling
10. Filter, search & category events
11. Theme management
12. Hero (date, greeting, quote)
13. Event wiring
14. Initialization

All functions are small, single-purpose and reusable — no logic is duplicated between the add and edit flows, and rendering is fully data-driven from a single `state` object.

---

## 📸 Screenshots

> _Add screenshots of the light mode dashboard, dark mode dashboard, task modal, and mobile view here before submitting, e.g.:_
> - `assets/screenshot-light.png`
> - `assets/screenshot-dark.png`
> - `assets/screenshot-mobile.png`

---

## 🔭 Future Improvements

- Optional Node.js + Express backend with a REST API and database (MongoDB/PostgreSQL) to sync tasks across devices
- User accounts and authentication
- Drag-and-drop task reordering and cross-list drag between filters
- Recurring tasks and reminders (browser notifications)
- Subtasks / checklists within a task
- Multi-language (i18n) support
- Export / import tasks as JSON or CSV
- Calendar view alongside the list view
- Collaborative/shared task lists

---

## 👤 Author

Built for the **Arch Technologies Web Development Internship — Task 2** submission.
