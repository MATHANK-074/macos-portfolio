# P6.4 — Universal Window Controls Enhancement Report

## 1. Objective
Enhanced the shared macOS traffic-light window controls in `src/features/windows/MacWindow.jsx` so close, minimize, and maximize/restore actions are immediately recognizable for Windows, non-Mac, and first-time visitors while preserving the authentic macOS appearance.

## 2. Previous vs. Updated Button Dimensions
| Property | Previous | Updated (P6.4) |
|---|---|---|
| Circle diameter | `12px` (`h-3 w-3`) | `17px` (`h-[17px] w-[17px]`) |
| Symbol size | `7–8px` | `9.5px` (`h-[9.5px] w-[9.5px]`) |
| Symbol visibility | Hover-only (`lightsHover`) | Permanently visible |
| Desktop hit area | `12 × 12px` | `24 × 24px` (`h-6 w-6`) |
| Mobile/touch hit area | `12 × 12px` | `28 × 36px` (`max-md:h-9 max-md:w-7`) |
| Gap between visible circles | `8px` | `8px` (`gap-[1px]` between `24px` hit boxes = `3.5 + 1 + 3.5 = 8px`) |

## 3. Symbol & Contrast Details
- **Red (`#ff5f57`) — Close**: Crisp `9.5px` SVG `×` (`#4d0000`, `strokeWidth="1.85"`), `aria-label="Close window"`.
- **Yellow (`#febc2e`) — Minimize**: Crisp `9.5px` SVG `−` (`#5a3800`, `strokeWidth="1.9"`), `aria-label="Minimize window"`.
- **Green (`#28c840`) — Maximize / Restore**: Crisp `9.5px` SVG expand/restore arrows (`#0b4614`, `strokeWidth="1.75"`), `aria-label` dynamically toggles between `"Maximize window"` and `"Restore window"`.

## 4. Files Modified
- `src/features/windows/MacWindow.jsx` — Updated shared traffic-light controls, permanently visible SVG glyphs, larger hit areas, drag-prevention (`onMouseDown` / `onTouchStart` `stopPropagation`), and default `title = "MATHAN OS V3.0"`.
- `docs/portfolio-upgrade/P6_4_WINDOW_CONTROLS_REPORT.md` — Created implementation report.

## 5. Application Coverage
Because all windowed applications share `MacWindow`, the enhanced controls apply uniformly to:
- Recruiter Hub (`RecruiterHubWindow.jsx`)
- Projects (`ProjectsWindow.jsx`)
- Resume (`Resume.jsx`)
- Finder (`FinderWindow.jsx`)
- Notes (`Note.jsx`)
- Terminal (`Cli.jsx`)
- Calendar (`CalendarWindow.jsx`)
- Achievements (`AchievementsWindow.jsx`)
- GitHub (`GitHubWindow.jsx`) & GitHub Stats (`GitHubStatsWindow.jsx`)
- Ask MATHAN AI (`AiChatWindow.jsx`)
- Contact (`ContactWindow.jsx`) & Blog (`BlogWindow.jsx`)

*Note*: `StoryPage.jsx` (My Journey) uses a full-screen editorial view with a `"Back to desktop"` button rather than a macOS window header and was preserved untouched.

## 6. Verification & Build Results
- `npm run build` — Executed after final edit.
- `npx eslint src/features/windows/MacWindow.jsx` — Executed after final edit.
- `node --test` — Executed across all unit test suites.
- **Browser Screenshots**: Not captured because Chrome DevTools MCP is unavailable in this environment (`DevToolsActivePort` inactive).
