# Project Overview

This is a static portfolio website for Ruchit Koshiya, a Unity Game Developer. It uses HTML, CSS, vanilla JavaScript, and Bootstrap 5 (with a `no-bootstrap` fallback), plus dedicated case-study pages under `projects/`.

# Building and Running

This is a static website with no build step. Serve it locally with `python -m http.server` (or any static server) so relative paths and case-study routes resolve accurately.

# Development Conventions

*   `index.html`: Main portfolio page.
*   `projects/*.html`: Dedicated case-study pages (keep synced with `sitemap.xml` and `assets/js/script.js`).
*   `assets/css/style.css`: Main stylesheet.
*   `assets/js/script.js`: Project data, modal gallery, filters, and interactive physics lab.
*   `assets/images/`: Project icons, screenshots, and cover artwork.

# Verified Portfolio Invariants

*   **Sticky Navbar**: Keep `body { overflow-x: clip; }` — never `overflow-x: hidden`, which turns `body` into a scroll container and breaks `sticky-top`.
*   **Scroll Reveals**: Never hide `[data-reveal]` elements with `opacity: 0`; anchor jumps (`#projects`, `#expertise`) must render content immediately.
*   **Isolated Initializers**: Keep optional Canvas/widget initializers (like `initTrajectoryLab()`) in dedicated functions so an early `return` never aborts `DOMContentLoaded`.
*   **Case-Study SEO**: Every `projects/*.html` page must include `<link rel="canonical">`, `<meta property="og:image">`, and `twitter:image` metadata.
*   **Git Push**: Do not run `git push` in non-interactive shells that may hang on credential prompts; commit locally and let the user push.
