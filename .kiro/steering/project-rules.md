---
inclusion: always
---

# Life Dashboard — Project Rules & Standards

## Project Overview
A self-contained, single-page life dashboard web app built with HTML, CSS, and Vanilla JavaScript.
No frameworks, no backend, no build tools required. All data persists via the browser LocalStorage API.

## Tech Stack
- **HTML** — semantic structure only (`index.html`)
- **CSS** — all styling in a single file (`css/style.css`)
- **JavaScript** — all logic in a single file (`js/app.js`), Vanilla JS only (no React, Vue, etc.)
- **Storage** — browser `localStorage` API, client-side only

## Folder Rules
```
To-Do List Life Dashboard/
├── index.html          ← only HTML file
├── css/
│   └── style.css       ← ONLY 1 CSS file allowed in this folder
└── js/
    └── app.js          ← ONLY 1 JS file allowed in this folder
```
- **Do NOT** add extra CSS or JS files.
- **Do NOT** add subfolders inside `css/` or `js/`.
- Keep all code clean, readable, and well-commented.

## Code Standards

### HTML
- Use semantic elements: `<header>`, `<main>`, `<section>`, `<footer>`
- Every interactive element must have an `aria-label`
- Use `id` attributes for unique elements, `class` for reusable ones

### CSS
- Use CSS custom properties (`--var`) for all colors, spacing, and theme values
- Define `:root` for light theme, `body.dark` for dark theme overrides
- Mobile-first responsive design using `@media` breakpoints
- Group styles by section with clear comment headers

### JavaScript
- Use `'use strict';` at the top
- Organize code into clearly labeled modules with comment banners
- LocalStorage keys must be prefixed with `ld_` to avoid collisions:
  - `ld_theme` — saved theme preference
  - `ld_todos` — saved todo items
  - `ld_links` — saved quick links
- Always wrap `JSON.parse` in a `try/catch`
- Use `const` by default, `let` only when reassignment is needed, never `var`

## Features
| Feature            | Description                                                  |
|--------------------|--------------------------------------------------------------|
| Theme Toggle       | Dark / Light mode, persisted in `ld_theme`                   |
| Live Greeting      | Time-of-day greeting + live clock, updates every second      |
| Focus Timer        | 25-min countdown with Start / Stop / Reset buttons           |
| Todo List          | Add, complete, edit (inline), delete — persisted in `ld_todos` |
| Quick Links        | Add via prompt (name + URL), delete on hover — `ld_links`    |

## Browser Compatibility
Must work in: Chrome, Firefox, Edge, Safari (modern versions).
No polyfills required — use only well-supported Web APIs.
 