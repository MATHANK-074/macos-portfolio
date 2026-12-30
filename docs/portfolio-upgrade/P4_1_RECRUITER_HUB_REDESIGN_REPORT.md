# P4.1: Recruiter Hub Editorial Light Theme Redesign Report

## 1. Existing UI Findings
- `src/features/windows/RecruiterHubWindow.jsx` previously used the dark `#14171d` → `#0d1015` background with 4 bordered statistic cards, bordered summary/role cards, and a dark footer action bar.
- `src/features/story/StoryPage.jsx` defines the portfolio's editorial light theme tokens (`--sp-bg: #EDEFF2`, `--sp-ink: #12161D`, `--sp-slate: #5B6573`, `--sp-rule: rgba(18,22,29,.14)`, `--sp-blue: #2B3EF2`), pairing `Bricolage Grotesque` for headings/UI with `Source Serif 4` for reading copy.

## 2. My Journey Design Tokens Reused
- Scoped under `.recruiter-hub` in `src/index.css`:
  - `--rh-bg: #EDEFF2`
  - `--rh-ink: #12161D`
  - `--rh-slate: #5B6573`
  - `--rh-rule: rgba(18, 22, 29, 0.14)`
  - `--rh-blue: #2B3EF2`
- Reused `.rh-link` underline hover transition and `prefers-reduced-motion` support from `StoryPage.jsx`.

## 3. Files Modified
- `index.html` — Extended the single Google Fonts `<link>` to include `Source Serif 4` alongside `Bricolage Grotesque` (zero duplicate font loading).
- `src/index.css` — Added scoped `.recruiter-hub`, `.rh-serif`, and `.rh-link` styles with `container-type: inline-size` without altering global body or other window themes.
- `src/features/windows/RecruiterHubWindow.jsx` — Redesigned into a single vertically scrollable editorial light-theme candidate profile.
- `docs/portfolio-upgrade/P4_1_RECRUITER_HUB_REDESIGN_REPORT.md` — This report.

## 4. Typography Changes
- Candidate name (`MATHANKUMAR K.`): `Bricolage Grotesque`, bold (`700`), `clamp(2rem, 5.5cqw, 3rem)` (`32px–48px`).
- Section titles & statistics: `Bricolage Grotesque`, semibold (`600`), `tabular-nums` for `7.57/10`, `2028`, and `300+`.
- Descriptions, education sublines, and capability lists: `Source Serif 4`, regular (`400`), `1.55–1.6` line height.

## 5. Layout Changes
Implemented the 8-part editorial hierarchy within `max-w-[760px]` centered inside `MacWindow`:
1. Candidate introduction (custom `/icons/recruiter-hub.png` badge, `MATHANKUMAR K.`, role, concise editorial intro).
2. Primary recruiter actions immediately below the intro (`View Resume` solid `#12161D` pill, `Download CV` outline pill, `Contact Me` outline pill).
3. Borderless 3-column statistics row (`7.57/10` CGPA, `2028` Expected graduation, `300+` LeetCode problems solved) with thin top dividers and zero cards/shadows.
4. Borderless Education section (`Kongu Engineering College`, `B.Tech — Artificial Intelligence & Data Science`, `2024–2028 · Erode, Tamil Nadu, India`).
5. Technical Capabilities in 4 clean text groups (`Programming`, `Full Stack & Mobile`, `Databases`, `Artificial Intelligence`) with `Full profile in Notes` link.
6. Selected Projects (`KrishiGuard`, `Aevora`, `LeaveSphere`) as editorial rows separated by thin horizontal dividers, natural text wrapping (no ellipsis truncation), and `View all projects` link.
7. Career Interests (`Software Development`, `Artificial Intelligence and Machine Learning`, `Backend Development`, `Full Stack Development`).
8. Secondary actions (`GitHub`, `LinkedIn`, `Copy Candidate Summary`).

## 6. Responsive Behavior
- Uses `container-type: inline-size` on `.recruiter-hub`, `px-4 py-6 sm:px-8 sm:py-8`, `grid-cols-1 sm:grid-cols-3`, `sm:grid-cols-2`, and `overflow-x-hidden overflow-y-auto light-scrollbar` so normal, maximized, resized, and mobile (`360px`–`430px`) windows scroll cleanly with zero horizontal overflow.

## 7. Functionality Regression Results
- Preserved all P4 handlers (`View Resume`, `Download CV` with `HEAD` PDF verification, `Contact Me`, `View Project`, `View all projects`, `Full profile in Notes`, `GitHub`, `LinkedIn`, `Copy Candidate Summary`, Dock/Spotlight/Terminal launch, and `MacWindow` controls).

## 8. Before and After Screenshots
- Automated Chrome DevTools screenshots were not captured (`DevToolsActivePort` not active in this environment). Live dev server is running at `http://localhost:5174` (and `5173`) for visual inspection.

## 9. Build and Automated Test Results
- **`node --test src/features/terminal/__tests__/terminalEngine.test.js src/data/__tests__/calendarAndAchievements.test.js src/data/__tests__/recruiterHub.test.js`:** **14/14 passed** (0 failures, 0 skipped).
- **`npm run build` (`vite build`):** **Passed** (`✓ built in 3.29s`, 3,415 modules).
- **`npx eslint src/features/windows/RecruiterHubWindow.jsx src/data/`:** **0 errors, 0 warnings**.

## 10. Remaining Issues
- Automated browser visual/DOM verification requires Chrome remote debugging (`chrome://inspect/#remote-debugging`), or manual inspection in your browser.
- No changes were pushed to GitHub or deployed to Vercel; Finder, Coding Arena, and wallpapers were not modified.
