---
inclusion: always
---

# Life Dashboard — Design Document

## Overview

Life Dashboard is a single-page, self-contained productivity web app. The visual language is clean and minimal — designed to reduce cognitive load so the user can focus on their tasks and time, not the interface itself.

---

## Layout

The dashboard is divided into three zones:

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER  — Greeting · Live Clock · Theme Toggle             │
├───────────────┬─────────────────────────┬───────────────────┤
│  Focus Timer  │      Todo List          │   Quick Links     │
│  (1fr)        │      (1.7fr)            │   (1fr)           │
└───────────────┴─────────────────────────┴───────────────────┘
│  FOOTER  — Tagline                                          │
└─────────────────────────────────────────────────────────────┘
```

- **Desktop (> 1024px):** 3-column CSS Grid — Timer | Todos | Links
- **Tablet (≤ 1024px):** 2-column — Timer and Links side by side; Todos spans full width below
- **Mobile (≤ 768px):** 1-column stacked — all widgets full width

---

## Color Palette

### Light Theme
| Role           | Variable           | Value      |
|----------------|--------------------|------------|
| Page bg        | `--bg`             | `#f0f2f5`  |
| Widget surface | `--surface`        | `#ffffff`  |
| Body text      | `--text`           | `#1a1a2e`  |
| Muted text     | `--text-muted`     | `#6b7280`  |
| Accent         | `--accent`         | `#4f46e5`  |
| Accent hover   | `--accent-hover`   | `#4338ca`  |
| Accent bg      | `--accent-light`   | `#eef2ff`  |
| Border         | `--border`         | `#e5e7eb`  |
| Danger         | `--danger`         | `#dc2626`  |

### Dark Theme
| Role           | Variable           | Value      |
|----------------|--------------------|------------|
| Page bg        | `--bg`             | `#0f0f1a`  |
| Widget surface | `--surface`        | `#1a1a2e`  |
| Body text      | `--text`           | `#e8eaf6`  |
| Muted text     | `--text-muted`     | `#9ca3af`  |
| Accent         | `--accent`         | `#818cf8`  |
| Accent hover   | `--accent-hover`   | `#a5b4fc`  |
| Accent bg      | `--accent-light`   | `#1e1b4b`  |
| Border         | `--border`         | `#2d2d4a`  |
| Danger         | `--danger`         | `#ef4444`  |

Theme is toggled by adding/removing the `dark` class on `<body>`. All colors are CSS custom properties so the entire theme switches in a single class change.

---

## Typography

- **Font family:** `Inter`, `Segoe UI`, `system-ui`, `-apple-system`, sans-serif
- **Base size:** 16px
- **Line height:** 1.6
- **Greeting heading:** 1.4rem, weight 700
- **Widget headings (h2):** 1rem, weight 700
- **Body / task text:** 0.9rem
- **Muted labels:** 0.75–0.85rem
- **Timer display:** 4rem, weight 800, tabular-nums

---

## Widgets

### Header
- Sticky at the top (z-index: 100)
- Left side: large greeting text + smaller live clock/date line
- Right side: circular theme toggle button (🌙 / ☀️)
- Smooth background + border transition on theme switch

### Focus Timer Widget
- Centered layout inside the widget card
- Oversized `MM:SS` display in the accent color
- Small uppercase status label below the display (`READY`, `FOCUSING…`, `PAUSED`, `SESSION COMPLETE!`)
- Three action buttons in a flex row:
  - **▶ Start** — green (`#16a34a`)
  - **⏸ Stop** — amber (`#ca8a04`)
  - **↺ Reset** — grey (`#6b7280`)
- The timer display pulses (opacity animation) while the countdown is active
- Disabled buttons have 38% opacity and `cursor: not-allowed`

### Todo List Widget
- Input row: text field + "Add" button side by side
- Task items rendered as `<li>` rows inside a scrollable `<ul>` (max-height: 380px)
- Each task row contains:
  - Custom CSS checkbox (indigo when checked, checkmark drawn with CSS borders)
  - Task text (strikethrough + muted color when done)
  - ✏️ Edit button → switches text span to an inline `<input>`
  - 🗑️ Delete button
- In edit mode: ✓ save button + ✕ cancel button replace the edit/delete pair
- Badge in the widget header shows count of remaining (non-done) tasks
- Empty state message shown when list is empty

### Quick Links Widget
- Links rendered as pill-shaped `<a>` buttons with accent border
- Each pill includes a 14×14 favicon (from Google's favicon service) + link name
- On hover: pill fills with accent color and lifts slightly (`translateY(-2px)`)
- A small red ✕ badge appears in the top-right corner of each pill on hover
- Links open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`)
- "+ Add Link" button in the widget header triggers two sequential `window.prompt()` calls
- Empty state message shown when no links are saved

---

## Interactions & Micro-Animations

| Interaction              | Behavior                                              |
|--------------------------|-------------------------------------------------------|
| Theme toggle click       | Class swap on `<body>`, all CSS vars transition 0.25s |
| Theme toggle hover       | Rotates 22° and scales up slightly                    |
| Button press             | `scale(0.96)` on `:active`                            |
| Timer running            | Display pulses with opacity animation (1.2s cycle)    |
| New todo / link added    | `fadeInUp` keyframe (opacity + translateY, 0.2s)      |
| Link pill hover          | Fills with accent, lifts 2px, box-shadow appears      |
| Delete badge hover       | Scales up 1.18× on the ✕ badge                        |
| Input focus              | Border changes to accent color                        |

---

## Accessibility

- All interactive elements have `aria-label` attributes
- Timer display uses `aria-live="polite"` and `aria-atomic="true"`
- Custom checkboxes support `:focus-visible` outline
- Color contrast meets WCAG AA in both themes
- Buttons have `:focus-visible` ring (3px solid accent, 2px offset)

---

## File Responsibilities

| File              | Responsibility                              |
|-------------------|---------------------------------------------|
| `index.html`      | Semantic structure only; no inline styles   |
| `css/style.css`   | All visual design via CSS custom properties |
| `js/app.js`       | All behavior, DOM manipulation, storage     |
