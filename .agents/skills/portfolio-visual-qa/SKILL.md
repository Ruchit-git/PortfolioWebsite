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
3. **Headless Chrome Screenshot & Nano-Detail Visual Audit**:
   - Capture desktop (`1440x1000`), `#physics-lab`, `#projects`, and mobile (`500x900` CSS width) screenshots into `$env:TEMP\portfolio-visual-audit\` (never leave temporary `qa-*` files in the repo).
   - Verify `document.documentElement.scrollWidth <= window.innerWidth`, `brokenImgs.length === 0`, and inspect the rendered PNGs directly for:
     - **Overlay/Scrim Opacity**: Ensure `::after` gradients on `.world-card` / `.project-card` never darken or obscure primary game artwork.
     - **Card & Ornament Collision**: Confirm overlapping cards (`.world-card--rescue` vs `Final Fight`) and decorative pseudo-elements (`.trajectory-card::before`/`::after`) never cover text labels (`FIELD TEST // 01`).
     - **Native Form Controls**: Confirm range sliders (`#launchAngle`) and buttons use explicit `appearance: none` track/thumb styling with crisp contrast.
     - **Interactive State**: Verify `#launchButton` updates `#trajectoryStatus`, `#back-to-top` is `display: none` at `y=0`, and project search/filters work even in `no-bootstrap` mode.
4. **Cleanup**:
   - Stop the temporary HTTP server and confirm `git status --short` contains no leftover temporary test files.
