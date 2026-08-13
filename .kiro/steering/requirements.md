---
inclusion: always
---

# Life Dashboard — Requirements

## Project Goal

Build a self-contained, single-page life dashboard that helps users manage their day — showing the time, running a focus timer, tracking tasks, and providing quick access to favorite websites. No backend, no frameworks, no setup required.

---

## Technical Constraints

### TC-1: Technology Stack
- **HTML** — structure only (`index.html`)
- **CSS** — styling only (`css/style.css`) — single file
- **JavaScript** — behavior only (`js/app.js`) — single file, Vanilla JS, no frameworks
- No React, Vue, Angular, jQuery, or any external libraries

### TC-2: Data Storage
- Use the browser **LocalStorage API** for all persistence
- All data is stored client-side only — no server, no database
- LocalStorage keys must be prefixed `ld_` to prevent collisions:
  - `ld_theme` — saved theme preference (`'light'` | `'dark'`)
  - `ld_todos` — saved todo items (JSON array)
  - `ld_links` — saved quick links (JSON array)

### TC-3: Browser Compatibility
- Must work in modern versions of: **Chrome, Firefox, Edge, Safari**
- No polyfills required — only use well-supported Web APIs
- Can be opened as a standalone local HTML file (no server needed)

### TC-4: Folder Rules
- Only **1 CSS file** inside `css/`
- Only **1 JavaScript file** inside `js/`
- No subfolders inside `css/` or `js/`

---

## Functional Requirements

### FR-1: Theme Toggle
- The user can switch between **dark mode** and **light mode**
- The chosen theme must be **saved in LocalStorage** (`ld_theme`)
- The theme must be **restored on page load** without a flash of the wrong theme
- A toggle button in the header shows 🌙 (switch to dark) or ☀️ (switch to light)

### FR-2: Greeting & Live Clock
- The header must display a **time-of-day greeting**:
  - 05:00–11:59 → "Good Morning ☀️"
  - 12:00–16:59 → "Good Afternoon 🌤️"
  - 17:00–20:59 → "Good Evening 🌆"
  - 21:00–04:59 → "Good Night 🌙"
- The header must display the **current time** formatted as `HH:MM:SS`
- The header must display the **current date** formatted as `Weekday, Month Day, Year`
- The clock must **update every second** via `setInterval`

### FR-3: Focus Timer
- Default duration: **25 minutes (1500 seconds)**
- Must display time in `MM:SS` format
- Must provide three buttons:
  - **▶ Start** — begins or resumes the countdown
  - **⏸ Stop** — pauses the countdown without resetting
  - **↺ Reset** — resets the countdown back to 25:00
- Start button must be **disabled while running**
- Stop button must be **disabled while not running**
- When the timer reaches **0:00**, the user must be notified:
  - Use the browser **Notifications API** if permission is granted
  - Fall back to `window.alert()` if not

### FR-4: Todo List — Add
- The user can type a task in a text input and click **"Add"** or press **Enter**
- Empty or whitespace-only input must be **ignored**
- Tasks must be **saved to LocalStorage** (`ld_todos`) after every change
- Tasks must be **restored from LocalStorage** on page load

### FR-5: Todo List — Complete
- Each task has a **checkbox**
- Clicking the checkbox **toggles** the `done` state
- Completed tasks must show **strikethrough text** and reduced opacity
- The widget header badge must show the **count of remaining (non-done) tasks**

### FR-6: Todo List — Edit
- Each task has an **✏️ edit button**
- Clicking it replaces the text span with an **inline text input** pre-filled with the current text
- The user can **confirm** the edit by pressing Enter or clicking ✓
- The user can **cancel** the edit by pressing Escape or clicking ✕
- Empty edits must be **rejected** (original text kept)

### FR-7: Todo List — Delete
- Each task has a **🗑️ delete button**
- Clicking it **removes the task** from the list and from LocalStorage immediately

### FR-8: Quick Links — Add
- A **"+ Add Link"** button in the widget header opens two sequential `window.prompt()` dialogs:
  1. "Enter a name for this link"
  2. "Enter the URL for [name]"
- If the URL has no protocol, **prepend `https://`** automatically
- Cancelled or empty prompts must be **silently ignored**
- New links must be **saved to LocalStorage** (`ld_links`)

### FR-9: Quick Links — Open
- Each link is displayed as a **pill-shaped button**
- Clicking a link **opens the URL in a new browser tab**
- Links use `target="_blank"` and `rel="noopener noreferrer"` for security

### FR-10: Quick Links — Delete
- Each link pill shows a small **✕ badge** on hover
- Clicking the ✕ **removes the link** from the list and from LocalStorage
- Clicking ✕ must **not** navigate to the link URL

### FR-11: Persistence — Restore on Load
- On every page load, the app must restore:
  - Saved theme preference
  - All saved todo items (with their `done` states)
  - All saved quick links

---

## Non-Functional Requirements

### NFR-1: Simplicity
- Clean, minimal interface with no unnecessary UI elements
- No configuration, login, or setup required
- Works by simply opening `index.html` in a browser

### NFR-2: Performance
- Page loads instantly (no network requests for core functionality)
- All DOM updates feel immediate — no noticeable lag
- `setInterval` for the clock must not cause layout thrashing

### NFR-3: Visual Design
- Clear visual hierarchy using size, weight, and color
- Readable typography with adequate line height and contrast
- Consistent spacing and border-radius across all widgets
- Smooth transitions when switching themes (0.25s ease)

### NFR-4: Accessibility
- All interactive elements must have `aria-label` attributes
- Focus indicators must be visible (`focus-visible` outline)
- Dynamic regions (timer, status) must use `aria-live`
- Color contrast must meet WCAG AA in both light and dark themes

### NFR-5: Responsiveness
- **Desktop (> 1024px):** 3-column grid layout
- **Tablet (≤ 1024px):** 2-column layout; todo spans full width
- **Mobile (≤ 768px):** single-column stacked layout
- **Small mobile (≤ 480px):** reduced font sizes and button padding
