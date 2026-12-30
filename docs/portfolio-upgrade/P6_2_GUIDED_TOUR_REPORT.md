# P6.2 — First-Time Visitor Guided Tour Implementation Report

## 1. Objective
Implemented a lightweight, 3-step interactive guided tour for first-time visitors in **MATHAN OS V3.0** using white handwritten instructions (`Caveat`), hand-drawn white SVG curved arrows, transparent white-outlined pill buttons, and dynamic `getBoundingClientRect()` target tracking.

## 2. Files Created & Modified
### Created
- `src/features/onboarding/tourSteps.js` — Centralized 3-step configuration (`my-journey`, `projects`, `resume`), `localStorage` persistence (`mathan-os-guided-tour-v1`), and `computeTourLayout()` dynamic positioning & SVG curved arrow calculation.
- `src/features/onboarding/GuidedTour.css` — Handwritten typography (`Caveat`), transparent pill buttons, target highlight ring, and `prefers-reduced-motion` support.
- `src/features/onboarding/GuidedTour.jsx` — First-visit invitation (`"First time here?"` / `"Take a quick tour of my portfolio."` with `Start Tour` and `Explore on my own`) and active 3-step tour overlay with `ResizeObserver`, scroll/resize/orientation listeners, keyboard navigation (`Escape`, `ArrowLeft`, `ArrowRight`), and screen-reader `aria-live` announcements.
- `src/features/onboarding/__tests__/guidedTour.test.js` — Unit tests for step sequence, dynamic desktop/mobile layout bounds, safe persistence fallback, and Terminal `start tour` / `restart tour` commands.
- `docs/portfolio-upgrade/P6_2_GUIDED_TOUR_REPORT.md` — This implementation report.

### Modified
- `index.html` — Added `Caveat:wght@500;600` to the existing Google Fonts stylesheet.
- `src/features/desktop/DesktopIcons.jsx` — Added `data-tour-target="my-journey"` and `data-tour-target="projects"` to the desktop shortcut buttons.
- `src/features/desktop/Dock.jsx` — Added `data-tour-target={id}` to `DockItem` buttons (`resume`, `finder`, etc.).
- `src/app/App.jsx` — Mounted `<GuidedTour booting={booting} />` and added `"Start Tour"` to Spotlight Search (`portfolio:start-tour`).
- `src/features/terminal/commandRegistry.js`, `intentResolver.js`, `commandExecutor.js` — Integrated `start tour` and `restart tour` into the P2 Terminal command engine.

## 3. Actual Target Identifiers
- Step 01 (`1/3`): `data-tour-target="my-journey"` (Desktop shortcut in `DesktopIcons.jsx`, with `story` fallback)
- Step 02 (`2/3`): `data-tour-target="projects"` (Desktop folder shortcut in `DesktopIcons.jsx`)
- Step 03 (`3/3`): `data-tour-target="resume"` (Dock icon in `Dock.jsx`)

## 4. First-Visit Behavior, Persistence & Restart
- Shows the lightweight invitation only after `!booting` and when `localStorage["mathan-os-guided-tour-v1"]` is not `"completed"` or `"skipped"`.
- Never auto-starts the tour without user click (`Start Tour`).
- `Explore on my own`, `Skip`, and `Escape` save `"skipped"`; `Finish` saves `"completed"`.
- Visitors can restart the tour anytime via Spotlight (`Start Tour`) or Terminal (`start tour` / `restart tour`).

## 5. Dynamic Positioning, Responsive & Accessibility
- Uses `getBoundingClientRect()` with `ResizeObserver`, `resize`, `orientationchange`, and capture-phase `scroll` listeners, plus `scrollIntoView({ inline: "center" })` for mobile Dock icons.
- Clamps annotation coordinates within `[16, viewportWidth - blockWidth - 16]` for 360px–430px mobile widths and desktop zoom levels.
- Announces step transitions via `aria-live="polite"`, traps background clicks during the active tour, and restores focus on dismissal.

## 6. Verification & Notes
- `node --test`: Executed across Finder, Terminal, and Guided Tour tests.
- `npm run build` & `npx eslint`: Executed after final edits.
- **Browser Screenshots**: Not captured because Chrome DevTools MCP is unavailable in this environment (`DevToolsActivePort` inactive).
