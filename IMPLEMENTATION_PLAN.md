# Sidekick prototype: implementation plan

## 0. Status

- Design source (link mode): Figma "Sidekick MLP V1 (Working File)", file `IRep3F9va7kSdyqoeMwIOL`,
  start node `311:109961` (Login page). Component source: "Vitech UI Library V1 (Fluent 2)",
  file `uislnRpn3HLZY9MWedXPIb`. Tokens: `src/styles/tokens.css` (already generated from the
  Figma "Style Guide" file `69wPA4QH9n4Lh1Bqew7QaU`).
- Not used: `~/Downloads/Sidekick Design Updates.fig` (sprint history, 146k layers) and
  `Sidekick Planning.fig`. Ignored by git.
- Figma MCP calls so far: 6 successful (MLP: session, page list, Login metadata, 2 screenshots;
  library: page list) + 2 failed on the old file key. Cache: `.figma-cache/`, references:
  `design-reference/`.
- Last updated: 2026-12-22. Current step: **1 (plan), waiting for approval.**

## 1. Inventory

### MLP pages (in Figma order)

| Page | Node | Notes |
| ---- | ---- | ----- |
| Icon Library | 6514:1327962 | icon names for `iconMap.js` |
| **Login** | 311:109961 | 6 states, inspected (below) |
| Primary Navigation | 4934:62187 | app shell / sidebar |
| Home | 3049:196282 | landing after sign-in ("inbox/default" frame sits behind the Session Recovery modal) |
| Notifications | 9031:147430 | |
| All Reviews | 4857:347870 | list |
| ↳ Review Details [Published] (GSK-104, 119) | 5386:1312165 | |
| Review States | 8408:573 | probably reference for status chips/states |
| Review Builder | 124:16236 | create/edit flow |
| ↳ Review Details | 5623:136336 | builder step |
| ↳ Digital Review Package Builder | 5623:388654 | builder step |
| ↳ Task List Builder | 5623:396757 | builder step |
| Individual's Task Page / Task Execution (GSK-87) | 3702:83923 | |
| ↳ Commenting Capabilities | 124:16232 | |
| ↳ Entity Centric View | 5396:302194 | |
| ↳ Properties View (GSK-88) | 5396:302195 | |
| ↳ ↳ Attributes (GSK-88-2) | 6177:191963 | |
| ↳ ↳ Parameters Tab (GSK-88-4) | 6127:492610 | |
| ↳ Table View (GSK-101) | 7272:309 | |
| ↳ Matrix View (GSK-120) | 7272:310 | |
| All Tasks (GSK-105) | 4857:349852 | |
| All Conversations (GSK-106) | 5624:124328 | |
| Administrative (GSK-98) | 5624:623256 | |
| Error States | 8642:204438 | reference for error/empty states |
| Archive | 812:64339 | skip (old drafts) |

Only Login is inspected so far. To keep Figma calls low, each later page gets its own
`get_metadata` + one screenshot per state at the start of its step, not up front.

### Login states (1440×1024 frames)

| State | Frame | Reference |
| ----- | ----- | --------- |
| Default: logo, "Login", Username ("Your GENESYS username"), Forgot username?, Password with show/hide, Forgot password?, Login button | 4226:288203 | `design-reference/signin-default_4226-288203.png` |
| Loading: blank page + "Signing in…" spinner | 4226:288215 | `signin-loading_…png` |
| Error: field values kept, inline error "Incorrect username or password, try again.", button reads "Try again" | 4226:288211 | `signin-error_…png` |
| Help dialog: "For Login Assistance: Please contact your Vitech Support or GENESYS Administrator." + OK | 8174:586100 | `signin-overlay_…png` |
| No license ("Option 2"): "You need a license to use Sidekick / Reach out to your administrator to get set up, then sign in again." + Try Again (back to sign-in) | 5623:7708 | `signin-license_…png` |
| Session Recovery modal over Home: same form, yellow "Important Message" banner, Reconnect button | 9263:61273 | `signin-modal_…png` |

**Tokens:** existing `tokens.css`: primitives (vitech), semantic light/dark, units compact/spacious,
Instrument Sans text styles. I'll spot-check it against the library's color and inputs pages in Step 3.
**Assets:** Sidekick logo (vector, `download_assets` once). Icons from the Icon Library page.
**Not designed (so far):** Forgot-username and forgot-password flows (I assume both open the
Login Assistance dialog), sign-out, the 404 page.

## 2. Steps (one commit each, stop after each)

1. Scaffold: Vite + React + react-router, ESLint 9 + jsx-a11y + Prettier, tokens.css + base.css,
   lazy routes, error boundary, 404, `storage.js` (fake auth/data), demo panel + `window.__app.seed`.
2. Core components from the Vitech library: Button, TextField (incl. password show/hide, inline
   error), Banner/alert, Dialog (native `<dialog>`), Spinner, Toast, Skeleton, Icon + `iconMap.js`,
   AuthLayout (card on gray).
3. Flow: **Sign in**: all 6 states, validation, loading, wrong-credentials error, no-license
   screen, Login Assistance dialog, Session Recovery modal (triggered from the demo panel).
4. Flow: Primary Navigation + Home (app shell).
5. Flow: Notifications.
6. Flow: All Reviews → Review Details [Published].
7. Flow: Review Builder (Review Details → Digital Review Package Builder → Task List Builder).
8. Flow: Task Page / Task Execution (+ Commenting, Entity Centric, Properties/Attributes/Parameters,
   Table, Matrix). Probably splits into 2–3 steps.
9. Flow: All Tasks.
10. Flow: All Conversations.
11. Flow: Administrative.
12. QA pass: axe, keyboard, reduced motion, 1024/1280/1440 (+375 for sign-in), dark mode if in
    scope, list of mismatches.
13. README, Vitest tests (storage, validation), deploy (only when you approve it).

Every flow step includes loading, empty and error states (from the Error States page where it has
them), focus management, a Playwright click-through in `scripts/qa/flow-<name>.mjs`, and
a 1440 screenshot compared with the Figma reference.

## 3. Choices

| Decision | Choice | Why |
| -------- | ------ | --- |
| Source of truth | MLP working file (link mode) | the file you pointed to; the local .fig files are older sprint history |
| Stack | React + Vite, plain CSS + tokens.css, Motion | skill default; tokens already exist |
| Components | Own components styled to the Vitech library (Fluent 2-based) | matches the custom Vitech look exactly; no dependency on Fluent's theme system |
| Auth | localStorage fake auth with demo accounts | prototype; makes every sign-in state reachable |
| Icons | `@fluentui/react-icons` (MIT) mapped by Figma name in `iconMap.js` | the library is Fluent 2, so the names should line up |
| Viewport | Desktop-first (designed at 1440), usable from 1024; sign-in works down to 375 | the frames are desktop only |

Demo accounts (proposed): `Administrator` / `sidekick` signs in; `nolicense` / `sidekick` shows the
no-license screen; anything else shows the error. Listed in the demo panel.

## 4. Folder structure

```
src/
  main.jsx  App.jsx  routes.jsx
  styles/   tokens.css  base.css
  components/   Button/ TextField/ Dialog/ Banner/ Spinner/ Toast/ Skeleton/ Icon/ (iconMap.js)
  layouts/      AuthLayout  AppShell
  pages/        auth/ home/ notifications/ reviews/ tasks/ conversations/ admin/ NotFound
  utils/        storage.js  validation.js
  seed/         <state>.js (build(now))
  demo/         DemoPanel.jsx
scripts/  fig/ (offline reader)  qa/ (shoot + flow-*.mjs)
design-reference/   Figma screenshots per state
```

## 5. Open questions and deviations from Figma

Questions: see the chat message (numbered list). Answers go here.

Deviations (to date):
- The "Important Message / Description" placeholder in Session Recovery becomes real copy
  (for example "Your session expired. Sign in again to pick up where you left off.").
