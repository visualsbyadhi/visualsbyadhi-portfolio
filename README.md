# Aurora Glass Portfolio

An interactive, glassmorphic portfolio for Adhiraj Singh Rathore (visualsbyadhi). It is a visitor-facing site built with plain HTML, CSS, and JavaScript, with a small optional Python server for local preview.

## Features

- **Single-page layout** with hero, About, Skills, Work, Journey, and Contact sections.
- **Light and dark themes** — deep burgundy and warm ivory cream. The toggle lives in the top bar, and the choice is remembered in the browser and applied before first paint so the page never flashes.
- **About page** — click the portrait in the About section to open a full-page view with extra photos and social links.
- **Project gallery** — clicking a project image opens a lightbox with keyboard (arrow keys, Escape) and swipe controls. Each project also has a detail modal.
- **Responsive navigation** with a mobile menu, scroll progress indicator, and active-section highlighting.
- **Data-driven content** — all text, links, colours, and images are read from `content.json`, so the page can be updated without touching HTML or JavaScript.
- **No accounts, logins, forms, or visitor data collection.** The site is read-only for visitors.

## Run it locally

**Requirements:** Python 3 and a modern browser.

**Option A — double-click `START.bat`** (Windows). It launches the local server and opens the site.

**Option B — from a terminal in this folder:**

```bash
python serve.py
```

Then open **http://localhost:4173**.

`serve.py` binds to `127.0.0.1` only, serves just the whitelisted site files, and sends security headers including a strict Content-Security-Policy. It has no build step and zero third-party dependencies.

> Opening `index.html` directly still renders the site using the built-in fallback content, but running through `serve.py` is recommended so `content.json` and the local content API are loaded.

## Editing content

Edit `content.json` to update the portfolio. The main sections are:

| Section | What it controls |
| --- | --- |
| `meta` | Name, role, location, availability, contact email, footer note, brand mark, accent colours, and theme-specific logo paths |
| `nav` | Navigation labels and section targets |
| `hero` | Intro text and call-to-action labels |
| `about` | About card copy, portrait image, badges, and stats |
| `aboutPage` | Full About view title, gallery photos, and social links |
| `skills` | Skill groups, icons, and items |
| `projects` | Project photos, categories, captions, links, and visibility |
| `experience` | Journey timeline entries |
| `contact` | Contact copy and social links |

Save the file and refresh the page to see the change. Images referenced by `content.json` live in this folder.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page shell and layout containers |
| `styles.css` | All visual styling, themes, and animations |
| `app.js` | Rendering, theme toggle, About page, gallery lightbox, and project modal logic |
| `theme-init.js` | Applies the saved theme before first paint |
| `content.json` | Default editable site content |
| `serve.py` | Local-only static server with security headers |
| `START.bat` | One-click Windows launcher |
| `maintenance.html`, `maintenance.css` | Holding-page assets used when the local server's maintenance flag is on |
| `about-portrait.jpeg`, `about-gallery-1.jpeg`, `about-gallery-2.jpeg` | About and gallery images |
| `project-brand-identity.jpeg`, `project-web-frontend.jpeg`, `project-graphics.jpeg` | Project images |
| `logo-cream.png`, `logo-burgundy.png`, `logo.jpeg` | Brand logos |

## Publishing as a static site

There is no build step. The public site can be hosted on any static host (for example GitHub Pages) by deploying the HTML, CSS, JavaScript, `content.json`, and image files. On a static host the local API endpoints are simply unavailable and the site falls back to `content.json`.

## Notes

- Fonts are loaded from Google Fonts, so an internet connection is needed for the intended typography.
- Text is HTML-escaped when rendered, and editable link and colour values are scheme-checked before use.
- `serve.py` is intended for local preview only. Keep private local files (such as the local database and generated Python caches) out of version control.
