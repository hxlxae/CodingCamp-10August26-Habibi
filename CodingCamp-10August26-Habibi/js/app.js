/* ================================================================
   app.js — Life Dashboard
   Vanilla JS only · 'use strict' · no frameworks · no build tools

   LocalStorage keys (all prefixed 'ld_'):
     ld_theme    — 'light' | 'dark'
     ld_name     — user's greeting name (string)
     ld_duration — custom Pomodoro duration in minutes (number)
     ld_todos    — JSON array of todo objects
     ld_links    — JSON array of link objects

   Modules:
     1. Helpers        — shared utilities
     2. Theme          — dark / light toggle
     3. Greeting       — live clock, date, custom name
     4. Name Modal     — open / save / close the set-name dialog
     5. Timer          — Pomodoro countdown + custom duration
     6. Todos          — CRUD, duplicate check, inline edit, sort
     7. Links          — add via prompt, delete
     8. Events         — all addEventListener calls in one place
     9. Init           — bootstrap on DOMContentLoaded
================================================================ */

'use strict';


/* ================================================================
   MODULE 1 — HELPERS
================================================================ */

/** Zero-pad a number to 2 digits: 7 → '07' */
const pad2 = n => String(n).padStart(2, '0');

/**
 * Safely read and JSON-parse a LocalStorage entry.
 * Returns fallback value on missing key or parse error.
 */
function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/** JSON-stringify and write a value to LocalStorage. */
const lsSet = (key, value) => localStorage.setItem(key, JSON.stringify(value));


/* ================================================================
   MODULE 2 — THEME
   Persists user preference under 'ld_theme'.
   Toggles 'dark' / 'light' class on <body>.
================================================================ */

const THEME_KEY = 'ld_theme';

/** Apply the saved (or default) theme immediately on load. */
function applyTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  document.body.classList.remove('light', 'dark');
  document.body.classList.add(saved);
  _syncThemeIcon(saved);
}

/** Toggle between light and dark; persist the choice. */
function toggleTheme() {
  const next = document.body.classList.contains('dark') ? 'light' : 'dark';
  document.body.classList.remove('light', 'dark');
  document.body.classList.add(next);
  localStorage.setItem(THEME_KEY, next);
  _syncThemeIcon(next);
}

function _syncThemeIcon(theme) {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const dark      = theme === 'dark';
  btn.textContent = dark ? '☀️' : '🌙';
  btn.title       = dark ? 'Switch to light mode' : 'Switch to dark mode';
  btn.setAttribute('aria-label', btn.title);
}


/* ================================================================
   MODULE 3 — GREETING (Live Clock & Date)
   Also reads the saved name to personalise the greeting line.
================================================================ */

const NAME_KEY = 'ld_name';

/** Map hour (0–23) → time-of-day string. */
function _timeOfDay(hour) {
  if (hour >= 5  && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 21) return 'Good Evening';
  return 'Good Night';
}

/** Emoji suffix for each time-of-day band. */
function _timeEmoji(hour) {
  if (hour >= 5  && hour < 12) return '☀️';
  if (hour >= 12 && hour < 17) return '🌤️';
  if (hour >= 17 && hour < 21) return '🌆';
  return '🌙';
}

/**
 * Rebuild the greeting string using the current time and saved name.
 * Examples:
 *   No name  →  "Good Morning ☀️"
 *   Name set →  "Good Morning, Alex! ☀️"
 */
function updateGreeting() {
  const now   = new Date();
  const hour  = now.getHours();
  const name  = localStorage.getItem(NAME_KEY) || '';

  const tod      = _timeOfDay(hour);
  const emoji    = _timeEmoji(hour);
  const greeting = name.trim()
    ? `${tod}, ${name.trim()}! ${emoji}`
    : `${tod} ${emoji}`;

  const time = `${pad2(hour)}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;

  const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MONTHS = ['January','February','March','April','May','June',
                  'July','August','September','October','November','December'];
  const date = `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

  const greetEl    = document.getElementById('greeting');
  const datetimeEl = document.getElementById('datetime');
  if (greetEl)    greetEl.textContent    = greeting;
  if (datetimeEl) datetimeEl.textContent = `${time}  ·  ${date}`;
}


/* ================================================================
   MODULE 4 — NAME MODAL
   Opens a dialog where the user types their name.
   Saves to 'ld_name' and immediately updates the greeting.
================================================================ */

/** Show the name modal, pre-filling any saved name. */
function openNameModal() {
  const modal = document.getElementById('name-modal');
  const input = document.getElementById('name-input');
  if (!modal || !input) return;

  // Pre-fill with saved name so the user can edit rather than retype
  input.value = localStorage.getItem(NAME_KEY) || '';
  modal.removeAttribute('hidden');
  input.focus();
  input.select();
}

/** Hide the name modal without saving. */
function closeNameModal() {
  const modal = document.getElementById('name-modal');
  if (modal) modal.setAttribute('hidden', '');
}

/** Save the entered name, update greeting, close modal. */
function saveName() {
  const input = document.getElementById('name-input');
  if (!input) return;

  const name = input.value.trim();
  // Allow clearing the name by saving an empty string
  localStorage.setItem(NAME_KEY, name);
  updateGreeting();
  closeNameModal();
}


/* ================================================================
   MODULE 5 — FOCUS TIMER
   Supports a custom duration (saved in 'ld_duration').
   Default: 25 minutes.
================================================================ */

const DURATION_KEY     = 'ld_duration';
const DEFAULT_DURATION = 25; // minutes

let _timerInterval = null;
let _timeLeft      = 0;     // current seconds remaining
let _isRunning     = false;
let _totalSeconds  = 0;     // total seconds for the current session

/** Read saved duration (minutes) from LocalStorage; fall back to default. */
function _getSavedDuration() {
  const val = parseInt(localStorage.getItem(DURATION_KEY), 10);
  return (!isNaN(val) && val >= 1 && val <= 120) ? val : DEFAULT_DURATION;
}

/** Format total seconds into 'MM:SS'. */
function _formatTime(secs) {
  return `${pad2(Math.floor(secs / 60))}:${pad2(secs % 60)}`;
}

/** Write _timeLeft into the timer display element. */
function _renderTimerDisplay() {
  const el = document.getElementById('timer-display');
  if (el) el.textContent = _formatTime(_timeLeft);
}

/** Sync button states, pulse animation, and status label. */
function _updateTimerUI(statusText) {
  const statusEl = document.getElementById('timer-status');
  const btnStart = document.getElementById('btn-start');
  const btnStop  = document.getElementById('btn-stop');
  const display  = document.getElementById('timer-display');

  if (statusEl) statusEl.textContent = statusText;
  if (btnStart) btnStart.disabled    = _isRunning;
  if (btnStop)  btnStop.disabled     = !_isRunning;
  if (display)  display.classList.toggle('pulse', _isRunning);
}

/**
 * Initialise timer state from saved duration.
 * Called once on load and after a successful "Set" action.
 */
function initTimer() {
  const mins    = _getSavedDuration();
  _totalSeconds = mins * 60;
  _timeLeft     = _totalSeconds;

  // Sync the duration input to reflect whatever is saved
  const durInput = document.getElementById('timer-duration-input');
  if (durInput) durInput.value = mins;

  _renderTimerDisplay();
  _updateTimerUI('Ready');
}

/** Start (or resume) the countdown. */
function startTimer() {
  if (_isRunning || _timeLeft <= 0) return;
  _isRunning = true;
  _updateTimerUI('Focusing…');

  _timerInterval = setInterval(() => {
    _timeLeft--;
    _renderTimerDisplay();

    if (_timeLeft <= 0) {
      clearInterval(_timerInterval);
      _timerInterval = null;
      _isRunning     = false;
      _updateTimerUI('Session complete! 🎉');
      _onTimerComplete();
    }
  }, 1000);
}

/** Pause the countdown without resetting. */
function stopTimer() {
  if (!_isRunning) return;
  clearInterval(_timerInterval);
  _timerInterval = null;
  _isRunning     = false;
  _updateTimerUI('Paused');
}

/** Reset to the beginning of the current session duration. */
function resetTimer() {
  clearInterval(_timerInterval);
  _timerInterval = null;
  _isRunning     = false;
  _timeLeft      = _totalSeconds;
  _renderTimerDisplay();
  _updateTimerUI('Ready');
}

/**
 * Apply a new custom duration from the number input.
 * Validates range 1–120, saves to LocalStorage, resets timer.
 */
function setCustomDuration() {
  // Block changes while the timer is running
  if (_isRunning) {
    alert('Stop the timer before changing the duration.');
    return;
  }

  const input = document.getElementById('timer-duration-input');
  if (!input) return;

  let mins = parseInt(input.value, 10);

  // Clamp to valid range
  if (isNaN(mins) || mins < 1)   mins = 1;
  if (mins > 120)                mins = 120;

  input.value = mins; // reflect clamped value back into input

  localStorage.setItem(DURATION_KEY, String(mins));
  initTimer(); // reinitialise with new duration
}

/** Fires when countdown reaches 0:00. */
function _onTimerComplete() {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Life Dashboard', {
      body: 'Focus session complete! Great work 🎉',
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🎯</text></svg>'
    });
  } else {
    setTimeout(() => {
      alert('Focus session complete! Great work 🎉\n\nTake a short break before your next session.');
    }, 100);
  }
}

/** Request notification permission the first time the user clicks Start. */
function _requestNotifPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}


/* ================================================================
   MODULE 6 — TODO LIST
   Data shape: [{ id: number, text: string, done: boolean }]
   Saved under 'ld_todos'.

   New features:
     • Duplicate prevention  — case-insensitive exact match check
     • Sorting               — default / A→Z / Z→A / pending-first
================================================================ */

const TODOS_KEY  = 'ld_todos';
const SORT_KEY   = 'ld_sort';

let _todos     = [];
let _editingId = null;         // id of todo currently in edit mode
let _sortMode  = 'default';    // 'default' | 'az' | 'za' | 'pending'

/* ── Persistence ── */

function loadTodos() {
  _todos    = lsGet(TODOS_KEY, []);
  _sortMode = localStorage.getItem(SORT_KEY) || 'default';
  _syncSortButtons();
  renderTodos();
}

function _saveTodos() { lsSet(TODOS_KEY, _todos); }

/* ── Duplicate check ── */

/**
 * Return true if a todo with the same text already exists.
 * Comparison is case-insensitive and trims whitespace.
 */
function _isDuplicate(text) {
  const normalised = text.trim().toLowerCase();
  return _todos.some(t => t.text.trim().toLowerCase() === normalised);
}

/** Show the duplicate warning banner, then hide it after 2.5 seconds. */
function _showDuplicateWarning() {
  const el = document.getElementById('todo-duplicate-warn');
  if (!el) return;

  el.removeAttribute('hidden');

  // Clear any previous auto-hide timeout
  if (_showDuplicateWarning._timer) clearTimeout(_showDuplicateWarning._timer);
  _showDuplicateWarning._timer = setTimeout(() => {
    el.setAttribute('hidden', '');
  }, 2500);
}

/* ── CRUD ── */

/** Add a new todo — blocks empty input and duplicates. */
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  // ── Duplicate prevention ──
  if (_isDuplicate(trimmed)) {
    _showDuplicateWarning();
    return;
  }

  _todos.push({ id: Date.now(), text: trimmed, done: false });
  _saveTodos();
  renderTodos();
}

/** Toggle done state. */
function toggleTodo(id) {
  const todo = _todos.find(t => t.id === id);
  if (!todo) return;
  todo.done = !todo.done;
  _saveTodos();
  renderTodos();
}

/** Remove by id. */
function deleteTodo(id) {
  _todos = _todos.filter(t => t.id !== id);
  if (_editingId === id) _editingId = null;
  _saveTodos();
  renderTodos();
}

/* ── Inline Edit ── */

function editTodo(id) {
  _editingId = id;
  renderTodos();
  const input = document.querySelector(`.todo-edit-input[data-id="${id}"]`);
  if (input) { input.focus(); input.select(); }
}

function saveTodoEdit(id) {
  const input = document.querySelector(`.todo-edit-input[data-id="${id}"]`);
  if (!input) return;

  const newText = input.value.trim();
  if (newText) {
    const todo = _todos.find(t => t.id === id);
    if (todo) todo.text = newText;
    _saveTodos();
  }
  _editingId = null;
  renderTodos();
}

function cancelTodoEdit() {
  _editingId = null;
  renderTodos();
}

/* ── Sorting ── */

/**
 * Set the active sort mode, persist it, and re-render.
 * @param {'default'|'az'|'za'|'pending'} mode
 */
function setSortMode(mode) {
  _sortMode = mode;
  localStorage.setItem(SORT_KEY, mode);
  _syncSortButtons();
  renderTodos();
}

/** Highlight whichever sort button matches _sortMode. */
function _syncSortButtons() {
  document.querySelectorAll('.sort-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.sort === _sortMode);
  });
}

/**
 * Return a sorted copy of _todos without mutating the source array.
 * 'default'  — insertion order (original push order by id)
 * 'az'       — alphabetical A → Z (case-insensitive)
 * 'za'       — alphabetical Z → A (case-insensitive)
 * 'pending'  — incomplete tasks first, then completed
 */
function _getSortedTodos() {
  const copy = [..._todos];

  switch (_sortMode) {
    case 'az':
      return copy.sort((a, b) =>
        a.text.toLowerCase().localeCompare(b.text.toLowerCase()));

    case 'za':
      return copy.sort((a, b) =>
        b.text.toLowerCase().localeCompare(a.text.toLowerCase()));

    case 'pending':
      return copy.sort((a, b) => {
        if (a.done === b.done) return 0; // preserve relative order within groups
        return a.done ? 1 : -1;          // pending (done=false) floats to top
      });

    case 'default':
    default:
      return copy.sort((a, b) => a.id - b.id); // oldest first (insertion order)
  }
}

/* ── Render ── */

/** Rebuild the entire todo list in the DOM from _todos. */
function renderTodos() {
  const listEl  = document.getElementById('todo-list');
  const emptyEl = document.getElementById('todo-empty');
  const badgeEl = document.getElementById('todo-count');

  if (!listEl) return;

  listEl.innerHTML = '';

  if (_todos.length === 0) {
    if (emptyEl) emptyEl.style.display = 'block';
    if (badgeEl) badgeEl.textContent   = '0';
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';

  // Badge shows remaining (non-done) task count
  if (badgeEl) {
    badgeEl.textContent = String(_todos.filter(t => !t.done).length);
  }

  _getSortedTodos().forEach(todo => {
    const li      = document.createElement('li');
    li.className  = `todo-item${todo.done ? ' done' : ''}`;
    li.dataset.id = todo.id;

    /* Checkbox */
    const cb     = document.createElement('input');
    cb.type      = 'checkbox';
    cb.className = 'todo-check';
    cb.checked   = todo.done;
    cb.setAttribute('aria-label',
      `Mark "${todo.text}" as ${todo.done ? 'incomplete' : 'complete'}`);
    cb.addEventListener('change', () => toggleTodo(todo.id));

    /* Text span or inline edit input */
    let contentEl;
    if (_editingId === todo.id) {
      contentEl            = document.createElement('input');
      contentEl.type       = 'text';
      contentEl.className  = 'todo-edit-input';
      contentEl.value      = todo.text;
      contentEl.maxLength  = 120;
      contentEl.dataset.id = todo.id;
      contentEl.setAttribute('aria-label', 'Edit task text');
      contentEl.addEventListener('keydown', e => {
        if (e.key === 'Enter')  saveTodoEdit(todo.id);
        if (e.key === 'Escape') cancelTodoEdit();
      });
    } else {
      contentEl             = document.createElement('span');
      contentEl.className   = 'todo-text';
      contentEl.textContent = todo.text;
    }

    /* Action buttons */
    const actions     = document.createElement('div');
    actions.className = 'todo-actions';

    if (_editingId === todo.id) {
      // Save button
      const saveBtn       = document.createElement('button');
      saveBtn.className   = 'btn-icon btn-save';
      saveBtn.textContent = '✓';
      saveBtn.setAttribute('aria-label', 'Save edit');
      saveBtn.addEventListener('click', () => saveTodoEdit(todo.id));

      // Cancel button
      const cancelBtn       = document.createElement('button');
      cancelBtn.className   = 'btn-icon';
      cancelBtn.textContent = '✕';
      cancelBtn.setAttribute('aria-label', 'Cancel edit');
      cancelBtn.addEventListener('click', cancelTodoEdit);

      actions.append(saveBtn, cancelBtn);
    } else {
      // Edit button
      const editBtn       = document.createElement('button');
      editBtn.className   = 'btn-icon btn-edit';
      editBtn.textContent = '✏️';
      editBtn.setAttribute('aria-label', `Edit task: ${todo.text}`);
      editBtn.addEventListener('click', () => editTodo(todo.id));

      // Delete button
      const delBtn       = document.createElement('button');
      delBtn.className   = 'btn-icon btn-delete';
      delBtn.textContent = '🗑️';
      delBtn.setAttribute('aria-label', `Delete task: ${todo.text}`);
      delBtn.addEventListener('click', () => deleteTodo(todo.id));

      actions.append(editBtn, delBtn);
    }

    li.append(cb, contentEl, actions);
    listEl.appendChild(li);
  });
}


/* ================================================================
   MODULE 7 — QUICK LINKS
   Data shape: [{ id: number, name: string, url: string }]
   Saved under 'ld_links'.
================================================================ */

const LINKS_KEY = 'ld_links';
let _links = [];

function loadLinks() {
  _links = lsGet(LINKS_KEY, []);
  renderLinks();
}

function _saveLinks() { lsSet(LINKS_KEY, _links); }

/** Ensure a URL starts with http:// or https://. */
function _normaliseUrl(url) {
  const t = url.trim();
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

function _getHostname(url) {
  try { return new URL(url).hostname; }
  catch { return ''; }
}

/** Prompt for name + URL, then add. */
function addLink() {
  const name = prompt('Enter a name for this link:\n(e.g. "GitHub", "YouTube")');
  if (!name || !name.trim()) return;

  const rawUrl = prompt(`Enter the URL for "${name.trim()}":\n(e.g. https://github.com)`);
  if (!rawUrl || !rawUrl.trim()) return;

  _links.push({ id: Date.now(), name: name.trim(), url: _normaliseUrl(rawUrl) });
  _saveLinks();
  renderLinks();
}

function deleteLink(id) {
  _links = _links.filter(l => l.id !== id);
  _saveLinks();
  renderLinks();
}

function renderLinks() {
  const container = document.getElementById('links-container');
  const emptyEl   = document.getElementById('links-empty');
  if (!container) return;

  container.innerHTML = '';

  if (_links.length === 0) {
    if (emptyEl) emptyEl.style.display = 'block';
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';

  _links.forEach(link => {
    const item     = document.createElement('div');
    item.className = 'link-item';

    /* Clickable pill */
    const a     = document.createElement('a');
    a.href      = link.url;
    a.target    = '_blank';
    a.rel       = 'noopener noreferrer';
    a.className = 'link-btn';
    a.title     = link.url;
    a.setAttribute('aria-label', `Open ${link.name} in a new tab`);

    // Favicon from Google's public service
    const hostname = _getHostname(link.url);
    if (hostname) {
      const img     = document.createElement('img');
      img.src       = `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`;
      img.alt       = '';
      img.className = 'link-favicon';
      img.width     = 14;
      img.height    = 14;
      img.onerror   = () => { img.style.display = 'none'; };
      a.appendChild(img);
    }

    const span       = document.createElement('span');
    span.textContent = link.name;
    a.appendChild(span);

    /* Delete badge — visible on hover via CSS */
    const delBtn       = document.createElement('button');
    delBtn.className   = 'btn-delete-link';
    delBtn.textContent = '✕';
    delBtn.setAttribute('aria-label', `Remove link: ${link.name}`);
    delBtn.addEventListener('click', e => {
      e.preventDefault();
      deleteLink(link.id);
    });

    item.append(a, delBtn);
    container.appendChild(item);
  });
}


/* ================================================================
   MODULE 8 — EVENTS
   All addEventListener calls live here.
   Keeps feature modules free of direct DOM coupling.
================================================================ */

function _wireEvents() {

  /* ── Theme toggle ── */
  document.getElementById('theme-toggle')
    ?.addEventListener('click', toggleTheme);

  /* ── Name modal: open ── */
  document.getElementById('btn-set-name')
    ?.addEventListener('click', openNameModal);

  /* ── Name modal: save via button ── */
  document.getElementById('btn-name-save')
    ?.addEventListener('click', saveName);

  /* ── Name modal: close via Cancel button ── */
  document.getElementById('btn-name-cancel')
    ?.addEventListener('click', closeNameModal);

  /* ── Name modal: close via X button ── */
  document.getElementById('btn-name-cancel-x')
    ?.addEventListener('click', closeNameModal);

  /* ── Name modal: save on Enter key, close on Escape ── */
  document.getElementById('name-input')
    ?.addEventListener('keydown', e => {
      if (e.key === 'Enter')  saveName();
      if (e.key === 'Escape') closeNameModal();
    });

  /* ── Name modal: close when clicking the backdrop ── */
  document.getElementById('name-modal')
    ?.addEventListener('click', e => {
      // Only close if the click was on the overlay itself, not the modal box
      if (e.target === document.getElementById('name-modal')) closeNameModal();
    });

  /* ── Timer: Start / Stop / Reset ── */
  document.getElementById('btn-start')
    ?.addEventListener('click', () => {
      _requestNotifPermission();
      startTimer();
    });

  document.getElementById('btn-stop')
    ?.addEventListener('click', stopTimer);

  document.getElementById('btn-reset')
    ?.addEventListener('click', resetTimer);

  /* ── Timer: Set custom duration ── */
  document.getElementById('btn-set-duration')
    ?.addEventListener('click', setCustomDuration);

  /* ── Timer: also apply duration on Enter key in the number input ── */
  document.getElementById('timer-duration-input')
    ?.addEventListener('keydown', e => {
      if (e.key === 'Enter') setCustomDuration();
    });

  /* ── Todo: Add via button ── */
  const todoInput  = document.getElementById('todo-input');
  const btnAddTodo = document.getElementById('btn-add-todo');

  btnAddTodo?.addEventListener('click', () => {
    if (!todoInput) return;
    addTodo(todoInput.value);
    todoInput.value = '';
    todoInput.focus();
  });

  /* ── Todo: Add via Enter key ── */
  todoInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      addTodo(todoInput.value);
      todoInput.value = '';
    }
  });

  /* ── Todo: Sort buttons (event delegation on the sort bar) ── */
  document.getElementById('todo-sort-bar')
    ?.addEventListener('click', e => {
      const btn = e.target.closest('.sort-btn');
      if (btn && btn.dataset.sort) setSortMode(btn.dataset.sort);
    });

  /* ── Quick Links: Add ── */
  document.getElementById('btn-add-link')
    ?.addEventListener('click', addLink);
}


/* ================================================================
   MODULE 9 — INIT
   Bootstrap in strict order so the page paints correctly from
   the first frame with no flashes or missing data.
================================================================ */

function init() {
  applyTheme();              // 1. Theme first — prevents light flash on dark preference
  updateGreeting();          // 2. Greeting immediately (no 1-second blank)
  setInterval(updateGreeting, 1000); // 3. Tick clock every second
  initTimer();               // 4. Load saved duration, set display to MM:SS
  loadTodos();               // 5. Restore todos + saved sort mode
  loadLinks();               // 6. Restore quick links
  _wireEvents();             // 7. Attach all DOM event listeners
}

document.addEventListener('DOMContentLoaded', init);
