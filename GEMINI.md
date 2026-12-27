# Project Overview

This is a static portfolio website for Ruchit Koshiya, a Unity Game Developer. It uses HTML, CSS, vanilla JavaScript, and Bootstrap 5 (with a `no-bootstrap` fallback), plus dedicated case-study pages under `projects/`.

# Building and Running

This is a static website with no build step. Serve it locally with `python -m http.server` (or any static server) so relative paths and case-study routes resolve accurately.

# Development Conventions

*   `index.html`: Main portfolio page.
*   `projects/*.html`: Dedicated case-study pages (keep synced with `sitemap.xml` and `assets/js/script.js`).
*   `assets/css/style.css`: Base & case-study stylesheet (keep heading font stack aligned with `field-notes.css`).
*   `assets/css/field-notes.css`: Homepage design system, hero 2.5D stage, physics sandbox, and tile framing rules.
*   `assets/js/script.js`: Project data, modal gallery, filters, and interactive physics lab.
*   `assets/images/`: Project icons, screenshots, and cover artwork.

# Verified Portfolio Invariants

*   **Sticky Navbar**: Keep `body { overflow-x: clip; }` — never `overflow-x: hidden`, which turns `body` into a scroll container and breaks `sticky-top`.
*   **Scroll Reveals**: Never hide `[data-reveal]` elements with `opacity: 0`; anchor jumps (`#projects`, `#expertise`) must render content immediately.
*   **Modal Stacking Context**: Keep `#projectModal` as a direct child of `<body>` outside `<main>` (because `<main>` uses `position: relative; z-index: 1`, which traps nested modals below `.modal-backdrop` at `z-index: 1050`).
*   **Parallax vs. Keyframes**: When adding pointer parallax to keyframe-animated elements (`.world-card--*`, `.world-stage-seal`, `.hero-section::after`), animate offsets via CSS `translate: var(--...)` rather than `transform` so float keyframes keep running cleanly, and reset both under `@media (prefers-reduced-motion: reduce)`.
*   **Tile & Case-Study Parity**: Keep SVG project covers on a `1200x675` viewBox, prefer square app icons over promo-banner screenshots in `.project-card`, apply `object-position` framing overrides for cropped subjects, and keep Google Fonts (`Space Grotesk`) loaded across all `projects/*.html` case studies.
*   **Isolated Initializers**: Keep optional Canvas/widget initializers (like `initTrajectoryLab()`) in dedicated functions so an early `return` never aborts `DOMContentLoaded`.
*   **Case-Study SEO**: Every `projects/*.html` page must include `<link rel="canonical">`, `<meta property="og:image">`, and `twitter:image` metadata.
*   **Git Push**: Do not run `git push` in non-interactive shells that may hang on credential prompts; commit locally and let the user push.
