# 📝 My To-Do List

A clean, lightweight browser-based To-Do app built with vanilla HTML, CSS, and JavaScript — no frameworks, no dependencies.

---

## ✨ Features

- **Add tasks** with an optional due date
- **Check off** tasks as complete (with a satisfying strikethrough)
- **Delete** individual tasks with the × button
- **Filter** tasks by: All · Active · Completed
- **Due date badges** that change colour based on urgency:
  - 🔵 Upcoming — neutral blue
  - 🟡 Due Today — amber warning
  - 🔴 Overdue — red alert
- **Persistent storage** — tasks survive page refreshes via `localStorage`
- **Responsive design** — works on desktop and mobile (≤ 480 px)
- **Clear Completed** button to bulk-remove finished tasks
- Live **task counter** ("X tasks left")

---

## 🗂️ Project Structure

```
todo-app/
├── index.html   # App shell & markup
├── style.css    # All styling (responsive, animations, badges)
└── app.js       # Task logic (add, toggle, delete, filter, persist)
```

---

## 🚀 Getting Started

No build step needed — just open the file in your browser.

```bash
# Clone or download the repo, then:
open index.html        # macOS
start index.html       # Windows
xdg-open index.html    # Linux
```

Or drag `index.html` into any browser tab.

---

## 🛠️ How It Works

| Concept | Implementation |
|---|---|
| State | `tasks[]` array in memory |
| Persistence | `localStorage` (JSON serialized) |
| Unique IDs | `Date.now().toString()` |
| Rendering | Full re-render on every state change |
| Filtering | In-memory filter over `tasks[]` |
| Due dates | Stored as `"YYYY-MM-DD"` strings, compared to today at render time |

---

## 📸 UI Overview

```
┌─────────────────────────────────┐
│  📝 My To-Do List               │
│  [Task input...] [Date] [Add]   │
│  [All] [Active] [Completed]     │
│  ─────────────────────────────  │
│  ☐  Buy groceries   📅 Today    │
│  ☑  Read book                   │
│  ─────────────────────────────  │
│  1 task left    Clear Completed │
└─────────────────────────────────┘
```

---

## 🌐 Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge) that support:
- `localStorage`
- `accent-color` CSS property
- ES6+ JavaScript (arrow functions, `const`/`let`, template literals)

---

## 📄 License

MIT — free to use, modify, and distribute.
