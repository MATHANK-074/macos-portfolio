# P2: Interactive Terminal & Intelligent Command Discovery Report

## 1. Existing Terminal Architecture Findings
- `src/features/windows/Cli.jsx` previously wrapped `react-console-emulator` inside `MacWindow` (`title="mathank — zsh — 80×24"`, `720×460`).
- Window opening in `src/app/App.jsx` uses `WindowState` / `setWindowState`, `activeWindow` / `setActiveWindow`, and `portfolio:restore-window` custom events (`MacWindow.jsx` restores minimized windows on `activeWindow === windowName` or event dispatch).
- **My Journey** (`StoryPage`) is controlled by `storyOpen` / `setStoryOpen(true)` in `App.jsx`, and **Settings** (Control Center) is controlled by `controlCenterOpen` / `setControlCenterOpen(true)`.

## 2. Root Cause of Multi-Word Command Failures
- `react-console-emulator` splits user input on whitespace and passes only the first argument token (`args[0]`) to `commands.open.fn(target)`. As a result, `open my journey` passed `"my"` to `open.fn` and dropped `"journey"`, causing multi-word and quoted application names to fail.
- `react-console-emulator` also lacked support for clickable React menu items, inline autocomplete suggestions, and draft-preserving Up/Down history navigation.

## 3. Files Created and Modified
### Created
- `src/features/terminal/commandNormalizer.js` — Input normalization, prefix stripping, negation detection, and unsafe input filtering.
- `src/features/terminal/fuzzyMatcher.js` — Damerau-Levenshtein edit distance, normalized similarity, and token-coverage-weighted scoring.
- `src/features/terminal/commandRegistry.js` — Centralized allowlisted command & alias registry.
- `src/features/terminal/terminalMenus.js` — Main menu, More Commands menu, dynamic Projects menu (`src/data/projects.js`), Open-App menu, Ambiguous menu, and Recovery menu.
- `src/features/terminal/intentResolver.js` — Deterministic multi-stage intent, NL, and confidence resolver.
- `src/features/terminal/terminalSuggestions.js` — Live prefix/alias/fuzzy autocomplete suggestion engine (max 5).
- `src/features/terminal/terminalHistory.js` — Session command history (capped at 100) with draft-preserving Up/Down navigation.
- `src/features/terminal/commandExecutor.js` — Pure command execution engine wired to P1 `src/data/*` modules.
- `src/features/terminal/__tests__/terminalEngine.test.js` — Automated `node:test` suite covering the P2 test matrix.
- `docs/portfolio-upgrade/P2_INTELLIGENT_TERMINAL_REPORT.md` — This report.

### Modified
- `src/features/windows/Cli.jsx` — Replaced `react-console-emulator` with a native React terminal renderer preserving exact macOS styling while supporting clickable/touchable menus, inline autocomplete, keyboard navigation, and mobile `Run` button.
- `src/app/App.jsx` — Passed `onOpenStory={() => setStoryOpen(true)}` and `onOpenSettings={() => setControlCenterOpen(true)}` to `<Cli />`.

## 4. Command Processing Architecture
1. **Input Normalization:** Trims, collapses whitespace, removes quotes/trailing punctuation, lowercases, and enforces `MAX_INPUT_LENGTH = 200`.
2. **Safety & Negation Check:** Rejects shell/XSS/env probes (`rm -rf /`, `sudo`, `cat .env`, `<script>`, `javascript:`) and negated requests (`Do not open my resume`).
3. **Active Menu Number Resolution:** Resolves integer inputs `1..N` against the current `activeMenu` only (preventing stale menu execution).
4. **Exact Command & Alias Matching:** Matches raw normalized input and prefix-stripped input (`open "My Journey"` → `my journey`).
5. **Ambiguity & Natural Language Intent:** Detects ambiguous phrases (`show my work`) and conversational requests (`How many LeetCode problems have you solved?`).
6. **Fuzzy Matching & Confidence Evaluation:** Runs Damerau-Levenshtein similarity with token coverage weighting and margin checks.

## 5. Supported Command Registry and Aliases
All 11 required intent groups (`journey`, `projects`, `skills`, `resume`, `github`, `leetcode`, `achievements`, `contact`, `settings`, `calendar`, `notes`) plus `music`, `ai`, `stats`, `education`, `whoami`, `history`, `help`/`menu`, `clear`/`cls`, `date`, and `time` are registered in `src/features/terminal/commandRegistry.js`.

## 6. Multiple-Choice Menu Implementation
- Startup renders `Last login: ... on ttys001`, `Welcome to MATHAN OS Terminal.`, and the 9-item numbered menu (`[1] My Journey` .. `[9] More Commands`).
- Every option is a semantic `<button type="button" role="menuitem">` styled as native monospace terminal text (`#30d158` key index, subtle hover/focus highlight).
- Clicking/tapping an option or typing its number runs through the same `runCommand()` → `executeTerminalInput()` pipeline and records the entry in session history.
- Nested Projects menu is generated dynamically from `src/data/projects.js`.

## 7. Natural Language Recognition Implementation
- Implemented deterministically in `src/features/terminal/intentResolver.js` via `NL_RULES` regex patterns and `stripCommandPrefix()` (`Can you show me your projects?`, `I want to see your resume`, `How many LeetCode problems have you solved?`, `What programming languages do you know?`, `How can I contact you?`).
- Specific factual queries (`How many LeetCode problems have you solved?`) return `300+ LeetCode problems solved.` directly from `src/data/codingStats.js`.

## 8. Fuzzy Matching Algorithm and Threshold Rationale
- Implemented Damerau-Levenshtein distance in `src/features/terminal/fuzzyMatcher.js` to handle single-character typos and adjacent transpositions (`leetcoed`, `calender`, `githb`, `resme`, `projets`, `my jurney`).
- **Threshold calibration:** High confidence `>= 0.80` (with `>= 0.05` margin over second-best candidate, or `>= 0.90` absolute), Medium confidence `0.60 .. < 0.80`, Low confidence `< 0.60`. Very short inputs (`<= 3` chars) require exact or prefix match only. Token-count coverage weighting (`0.6 + 0.4 * coverage`) prevents single-word typos like `githb` from tying with multi-word aliases like `github stats`.

## 9. Ambiguity Handling
- Ambiguous phrases (`show my work`, `portfolio`, `code`) and medium-confidence fuzzy matches present up to 3 clickable numbered choices (`Which application did you mean?`).
- Unknown/low-confidence inputs display `Command not recognized.` with a 4-item recovery menu (`My Journey`, `Projects`, `Resume`, `Show All Commands`).

## 10. Autocomplete and History Implementation
- `getCommandSuggestions(input, 5)` provides up to 5 inline monospace suggestions on non-empty input (`Tab` completes, `ArrowDown`/`ArrowUp` navigates suggestions when `historyIndex === -1`, `Enter` executes, `Escape` dismisses).
- `navigateHistory` preserves the user's unsent draft when browsing Up/Down through session history, and `Ctrl+L` clears terminal output when focused.

## 11. Window Manager Integration
- `Cli.jsx` integrates directly with `App.jsx` via `setWindowState`, `setActiveWindow`, `portfolio:restore-window` (restores minimized windows without duplicates), `onOpenStory` (My Journey), and `onOpenSettings` (Control Center).
- Unavailable handlers accurately report `<App> is currently unavailable.` instead of claiming success.

## 12. Security Verification
- Zero `eval()`, `new Function()`, shell execution, or `dangerouslySetInnerHTML`.
- All user input is rendered as escaped React text nodes, capped at 200 characters, and unsafe probes (`rm -rf /`, `sudo`, `cat .env`, `<script>alert(1)</script>`, `javascript:alert(1)`) are blocked by `isUnsafeInput`.
- No external AI API calls are made by the terminal.

## 13. Automated Test Results
- **`node --test src/features/terminal/__tests__/terminalEngine.test.js`:** **7/7 tests passed** (0 failures, 0 skipped, ~100ms).
- **`npm run build` (`vite build`):** **Passed** (`✓ built in 1.13s`, 3,412 modules).
- **`npx eslint src/features/terminal/ src/features/windows/Cli.jsx src/app/App.jsx`:** **0 errors** (1 pre-existing `react-hooks/exhaustive-deps` warning in `App.jsx` line 307).

## 14. Desktop and Mobile Verification
- Terminal uses `overflow-x-hidden overflow-y-auto break-words`, clickable `<button role="menuitem">` options, and a mobile `Run` submit button for touch users without a hardware keyboard.
- Automated Chrome DevTools browser verification was not run (Chrome remote debugging port `DevToolsActivePort` not active in this environment); local dev server is running on `http://localhost:5173` for live inspection.

## 15. Before and After Screenshots
- Not captured (Chrome DevTools remote debugging port unavailable).

## 16. Theme Preservation Verification
- Preserved exact `MacWindow` chrome (`mathank — zsh — 80×24`), dark frosted gradient (`rgba(30,30,33,0.86)` → `rgba(16,16,18,0.92)`), `MONO_STACK` (`12.5px`, line-height `1.55`), `#30d158` prompt (`mathank@portfolio ~ %`), and `#ffffff` input text.

## 17. Remaining Blockers
- Automated browser screenshot/DOM verification requires Chrome remote debugging (`chrome://inspect/#remote-debugging`), or manual verification in your browser at `http://localhost:5173`.

## 18. Confirmation of Phase Boundaries
- **Confirmed:** None of P3–P7 features were implemented; no changes were pushed to GitHub or deployed to Vercel.
