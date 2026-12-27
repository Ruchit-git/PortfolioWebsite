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
   - Start a temporary local static server on a dedicated loopback port (`python -m http.server 8795 --bind 127.0.0.1`) inside the verification script so cleanup is deterministic.
   - Author temporary Python/CDP test scripts in `$env:TEMP\portfolio-visual-audit\` via `write_file` (never nest PowerShell `@'` inside `@'`, which injects a literal `@'` syntax error).
3. **Headless Chrome Screenshot & Nano-Detail Visual Audit**:
   - Enable `Network.enable` and `Network.setCacheDisabled({ cacheDisabled: true })` via CDP before navigating so Chromium never serves stale CSS/JS from prior local runs.
   - Capture desktop (`1440x1000`), `#physics-lab` (initial + post-drag), `#projectModal`, project tile bands, case study views (`projects/*.html`), and mobile/tablet widths (`320`–`1440`) into `$env:TEMP\portfolio-visual-audit\` (never leave temporary `qa-*` files in the repo).
   - Verify `document.documentElement.scrollWidth <= window.innerWidth`, `brokenImgs.length === 0`, and inspect the rendered PNGs directly for:
     - **Overlay/Scrim Opacity**: Ensure `::after` gradients on `.world-card` / `.project-card` never darken or obscure primary game artwork.
     - **Card & Ornament Collision**: Confirm overlapping cards (`.world-card--rescue` vs `Final Fight`) and decorative pseudo-elements (`.trajectory-card::before`/`::after`) never cover text labels (`FIELD TEST // 01`).
     - **Native Form Controls**: Confirm range sliders (`#launchAngle`) and buttons use explicit `appearance: none` track/thumb styling with crisp contrast.
     - **Interactive Physics, Pan, Modal & Typography**: Dispatch real `Input.dispatchMouseEvent` drags on `#trajectoryCanvas` (verify aim readout updates, arc never clips below `groundY`, and raise/lower miss hints hold above `45°`), verify non-zero `--pan-*` vars on hero pointer move, confirm `#projectModal` opens cleanly above the backdrop (`z-index`), and verify computed `Space Grotesk` headings on `projects/*.html` plus `#back-to-top` hidden at `y=0` and search/filters working in `no-bootstrap` mode.
4. **Cleanup**:
   - Stop the temporary HTTP server and confirm `git status --short` contains no leftover temporary test files.
