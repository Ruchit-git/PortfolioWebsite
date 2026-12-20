---
name: portfolio-visual-qa
description: >-
  Run headless browser visual, alignment, and syntax checks on the static portfolio
  website across desktop and mobile viewports. Use after editing HTML, CSS, or JS
  before committing changes.
---

# Portfolio Visual QA

Verify layout, text alignment, image loading, and JS health in a real browser before committing.

## Steps

1. **JS Syntax & Legacy Scan**:
   - Run `node --check assets/js/script.js`
   - Run `npx.cmd -y modern-web-guidance@latest legacy-scan assets/js/script.js --json`
2. **Serve Locally**:
   - Start a temporary local static server (`python -m http.server 8766 --bind 127.0.0.1`).
3. **Headless Chrome Screenshot & Overflow Audit**:
   - Capture desktop (`1440x1000`) and mobile (`500x900` CSS width) screenshots into `$env:TEMP\portfolio-visual-audit\` (never leave temporary `qa-*` files in the repo).
   - Verify `document.documentElement.scrollWidth <= window.innerWidth`, `brokenImgs.length === 0`, and inspect the rendered PNGs directly.
4. **Cleanup**:
   - Stop the temporary HTTP server and confirm `git status --short` contains no leftover temporary test files.
