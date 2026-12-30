# Sidekick prototype: implementation plan

## 0. Status

- Design source (link mode): Figma "Sidekick MLP V1 (Working File)", file `IRep3F9va7kSdyqoeMwIOL`,
  start node `311:109961` (Login page). Component source: "Vitech UI Library V1 (Fluent 2)",
  file `uislnRpn3HLZY9MWedXPIb`. Tokens: `src/styles/tokens.css` (already generated from the
  Figma "Style Guide" file `69wPA4QH9n4Lh1Bqew7QaU`).
- Not used: `~/Downloads/Sidekick Design Updates.fig` (sprint history, 146k layers) and
  `Sidekick Planning.fig`. Ignored by git.
- Figma MCP calls so far: about 69 successful (step 7a: session, metadata, 2 design contexts, about 21 screenshots of Commenting Capabilities 124:16232; step 6c: 7 Task List setup screenshots; step 6b: metadata for DRP Builder 5623:388654 and Task List Builder 5623:396757, 8 DRP screenshots; step 5b: Home 244424:21604 metadata + screenshot; step 4: 2 × `download_assets` on 244427:59943 for the app icon (cropped from the 2× render) and the "In Progress" status SVG; step 3: builder screen + nav metadata, logo `download_assets` on 5623:7710; step 2: variable defs on both review screens; screenshots of library buttons, inputs, dropdowns, pop ups, toasts; MLP: + Review Details builder and published, metadata + screenshot each; MLP: session, page list, Login metadata, 2 screenshots;
  library: page list, session, buttons metadata, 2 variable defs) + 4 failed (2 on the old file
  key, 2 variable-defs calls on page nodes). Cache: `.figma-cache/`, references:
  `design-reference/`.
- Last updated: 2026-12-29. Current step: **7a (Task Execution commenting), built, not committed.** Then 8 (QA pass). Lens builder stays a placeholder until there is a Figma page. Task List builder follow-ups available in Figma: custom task (5623:396771), import from library (5623:396833, 5623:396846), task properties panel (5623:396859), Stakeholders tab. Done: 1 scaffold, 2 component design system, 3 Review Builder / Review Details, 4 Published Review Details + task list, Lead multi-select, 5 Home list, 5b Home work items (244424:21604) + ☰ navigation panel + All Reviews, 6 Sign in + route guard + sign-out, 6b Digital Review Package builder, 6c Task List builder. QA scripts: `flow-comments`, `flow-example`, `flow-tasks`, `flow-package`, `flow-signin`, `flow-scaffold`, `flow-components`, `flow-review-builder`, `flow-review-details`, `flow-home` (all pass).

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

Scope set by you on 2026-12-22: start with the **Review Builder**. Other pages wait until you send
their screens.

1. Scaffold: Vite + React + react-router, ESLint 9 + jsx-a11y + Prettier + Stylelint (token rule,
   4b), tokens.css + base.css, lazy routes, error boundary, 404, `storage.js` (fake auth/data),
   demo panel + `window.__app.seed`.
2. Component design system from the Vitech library, styled only with tokens.css (4b), with a
   `/design-system` page that shows every component and state: Button (primary, secondary,
   subtle), TextField, TextArea, Select (with person icon), DatePicker field, Tag/Badge
   (Current, Start, Static, Coming soon!), Card, Accordion section, Stepper item, Dialog
   (native `<dialog>`), Toast, Spinner, Skeleton, Avatar, Icon + `iconMap.js`, AppHeader,
   PageHeader.
3. Flow: **Review Builder / Review Details** (5624:9029): the form (Review Name*, Review ID +
   type tag, Lead*, Locking Date*, Closing Date*, Purpose, Description, Guidance), the side
   stepper (Review Details · Lens · Digital Review Package · Tasks · Workflow "Coming soon!"),
   created/modified footer, autosave draft, validation on blur and on Publish, **Publish**
   (confirm → loading → toast → published view). Placeholder screens for **Lens builder**,
   **Digital Review Package builder** and **Task List builder**, reached from the stepper.
4. Flow: **Published Review Details** (244427:59943): header with status select ("Accepting
   Comments"), Static tag, Locked/Closed dates, overflow menu; collapsible Purpose / Description /
   Guidance; cards for Lens, Digital Review Package, Tasks (→ task list) and Workflow (disabled);
   Lead list. **Task list → Task Execution** placeholder.
5. Home: a simple list of reviews (drafts → builder, published → details) + "New review". It's a
   stand-in and will change.
   5b. Home = work items (review and comment tasks) from every review you're in, per 244424:21604:
   Saved Facet, Filters, Sort by, Date sort, Save As, Reset, Show more. The old list moved to
   **All Reviews** (`/reviews`), opened from the ☰ panel, with "New review" in the panel and the
   page header.
6. Flow: **Sign in**: default, loading, wrong-credentials error (demo `admin` / `sidekick`),
   Forgot username/password → "For Login Assistance" dialog. Route guard and sign-out.
6b. Digital Review Package builder, class folders flow (5623:388655): projects phase (Repository
   Explorer, loading, chips) → content phase (one card per project, Model Content Selection in
   Classic mode, loading, Preview / Update Content) → Finish. Reusable Tree, SelectableList, Tabs.
6c. Task List builder, "task list setup" (5623:396780): task lists with name, searchable multi
   assignee, due date, ⋮ (duplicate / delete), collapse; task rows with type, name, description,
   review object picked from the DRP; add / reorder / remove tasks; Save As Task Library; autosave;
   Finish validates. Publishing turns the lists into tasks (one per assignee).
   Lens builder: placeholder until there is a Figma page.
7a. Task Execution: **Commenting Capabilities** (124:16232). Task page with the diagram on the left and
   Comments on the right: conversation list, conversation view, composer (type, priority, resolver,
   formatting, @mention, #comment), reply, edit, relate, properties, delete, teammates' updates with
   Refresh, decision + approval, comment markers on the diagram. `src/pages/tasks/execution/`,
   `src/utils/commentStore.js`, `src/utils/richDoc.js`, `src/seed/conversations.js`, `diagrams.js`.
7. Later (when you send screens): the other Task Execution views, Primary Navigation, Notifications, All Reviews, the Task
   pages, All Tasks, All Conversations, Administrative.
8. QA pass: axe, keyboard, reduced motion, responsive 1024/1280/1440 plus tablet 768.
9. README, Vitest tests (storage, validation), deploy (only when you approve it).

Every flow step includes loading, empty and error states, focus management, a Playwright
click-through in `scripts/qa/flow-<name>.mjs`, and a 1440 screenshot compared with the Figma
reference.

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

## 4b. Token rule (components use tokens.css only)

Every component and page styles itself with the `tokens.css` variables only. That means no hex/rgb
colors, no raw spacing px and no font sizes outside `tokens.css`. Exceptions: `0`, `1px` borders,
`100%`, and layout sizes (widths, heights) taken from the frame. Dark mode
(`[data-theme="dark"]`) and spacious density (`[data-density="spacious"]`) then work without
changing any component.

- **Checked:** the library's button symbols (`132:2140`, `182:2582`) are bound to the same
  Style Guide variables as `tokens.css`, with the same values. Names map by dropping the
  collection prefix: `primary/primary` → `--primary`, `primary/on primary` → `--on-primary`,
  `primary/primary variant` → `--primary-variant`, `surfaces/surface` → `--surface`,
  `surfaces/outline` → `--outline`, `surfaces/on surface variant` → `--on-surface-variant`,
  `primary/blue020|030` → `--blue-020|030` (hover/click), spacing `xxxxs|xxs|sm|xxxxl` →
  `--space-*`. The library's decision log writes these as `--color-*`; we keep the generated
  names without `color-`.
- **Added to tokens.css:** `label/md` text style (`--text-label-md` + `.text-label-md`, Instrument
  Sans 500 14/1) and a Shape group (`--radius-control: 6px`, focus ring 2px / 3px offset in
  `--outline-container`). These come from the library, not from the Style Guide variables.
- **Each component step:** call `get_variable_defs` once on the component's symbol frame and
  cache it. Any variable or text style missing from `tokens.css` gets added there first, then
  used. Primitives (`--blue-030` …) only where the library binds a primitive itself.
- **Enforced:** the scaffold adds Stylelint (`color-no-hex`, `color-named: never`, and a
  disallowed list for raw px in `padding|margin|gap|font-size|border-radius`), ignoring
  `tokens.css`. `npm run lint` runs it.

## 4c. Components (step 2)

`src/components/`: Button (primary, secondary, tertiary, subtle; sm/md; icon, loading, disabled), Field (label, required, hint, error wiring), TextField (leading icon, password reveal), TextArea, Select (listbox: keyboard, typeahead, heading, check), DateField, Tag (neutral, primary, container, soon, outline), Avatar, Card, Disclosure, Menu, StepItem, LinkCard, Dialog (native), Toast (provider + `useToast`), Spinner, Skeleton, AppHeader (builder/app), PageHeader, Icon + `iconMap.js`, Placeholder, ErrorBoundary. Added tokens: `--text-label-sm`, `--text-heading-md`, `--leading-none|body`, `--radius-md|lg`, `--shadow-raised`, `--scrim`.

## 5. Answers (2026-12-22) and deviations from Figma

1. Scope: the Review Builder first (see step list). Lens, Digital Review Package and Task List
   builders are placeholders, and so is Task Execution. Home is just a list of reviews.
   (Superseded: DRP and Task List builders in 6b/6c, Home in 5b, Task Execution comments in 7a.)
2. No-license screen: later, maybe.
3. Session Recovery: later, maybe.
4. Demo login: `admin` / `sidekick`.
5. Forgot username/password → "For Login Assistance" dialog.
6. Responsive layouts (desktop down to tablet); the mobile experience comes later.
7. Dark mode: later. The token rule keeps it cheap to add.
8. Components match the Vitech library and use the token variables only; build a reusable
   component design system (step 2, `/design-system` page).
9. Icons: Fluent icons (`@fluentui/react-icons`) mapped by Figma name.

Not designed (built from existing patterns, flagged in the UI code comments):
- Publish confirmation, publish validation errors, success toast.
- Lens / Digital Review Package / Task List builder screens (at first) and the task list
  (gray labeled placeholders).
- All Reviews page (the old Home list) and the ☰ navigation panel (New review, Home, All Reviews).

Deviations:
- Step 7a (Task Execution comments), data version 6:
  - The diagram is drawn from seed data (selectable, keyboard-reachable entities) instead of the Patriot missile image in Figma. Its toolbar sits 64px from the bottom (Figma 40) to clear the Demo panel. "Entity View" shows a "coming later" toast.
  - Comment codes read "#LLA-1-T-3-C-2" (review, task, comment). Avatars show initials, not photos.
  - Rules taken from the Figma notes or chosen where it is silent: a decision closes the conversation, resolves the first comment and starts approval at Pending; only the conversation's resolver can leave one; new comments offer Standard and Question only; you edit only your own comments; deleting and changing type, priority or resolver is for the author or a review lead.
  - Locked reviews take replies but no new conversations; Closed reviews are read-only (not designed).
  - Added: the entity chip in the composer, and a Related row in Properties.
  - There is no backend, so teammates are simulated: Demo panel → "A teammate…" adds, edits, deletes or changes a comment. Changes wait behind Refresh; if both edit one comment, the first save wins.
  - A decision also completes the matching comment task on Home.
- Example draft: the default demo state's draft (review 83) is filled in across Review Details, Digital Review Package and Tasks (`src/seed/draftExample.js`). The Demo panel's "Blank draft" state keeps the unfilled version, which the builder QA scripts use. Data version 5.
- Step 6c (Task List builder): codes read "<review code>-L1-T1" instead of "PRO-123-456". The Task Type select keeps its label after a type is chosen (Figma shrinks it to an icon). Drag dots are shown, but reordering is Move up / Move down in the task ⋮ menu (keyboard friendly). The list ⋮ menu offers Duplicate / Delete (Figma's options menu 5623:396902 isn't built in detail). The numbered-list and pin icons in the list header are left out. Finish validates (not designed): inline errors under the row, warning toast, focus on the first. Save As Task Library only shows a toast. The review-object picker lists only what the review's Digital Review Package holds, shows an empty state linking to the DRP builder, and leaves out view Preview thumbnails. Stakeholders tab says "coming later". Assignees use the Select with a new search option; 4 people added from the Figma menu (data version 4).
- Step 6b (DRP builder): the mock repository uses a consistent aerospace story instead of "Folder Name" / "Lorem Ipsum Project" / "Entity". Added (not in Figma): check marks and a Cancel / Add footer in Repository Explorer, search also matches folder names, removable project chips (all chips shown instead of "6+"), a Cancel / Save content footer and item counts in Model Content Selection, the Preview Content dialog, and Finish returning to Review Details with a toast (the step then shows Edit). Header actions are Previous / Next, then Previous / Finish (Figma also shows Publish in the content phase). Containment and Packages tabs say "coming later" (separate Figma flows 5623:388755, 7914:36676). The restricted project shows as "Unknown" with the Figma permission message. Toasts now sit below the page header so they never cover header actions.
- Step 6 (Sign in): empty fields show "Enter your username." / "Enter your password." (not in Figma). On wrong credentials "Forgot password?" stays under the error (Figma hides it) so help is still reachable. Title uses heading/md 18px (Figma ~20px); page background uses `--surface-variant`. Every page except Login and /design-system needs a session; after sign-in you return to the page you asked for. The header avatar opens an account menu with Sign out (not in Figma). The Demo panel shows the demo login and a Sign out link; Reset demo keeps you signed in. No-license screen and Session Recovery: later.
- All Reviews (not designed, was the step-5 Home): Drafts and Published groups of card rows (name, ID, modified time, lead avatars, Draft or review-state tag), empty state with New review, loading skeleton.
- ☰ navigation panel (not designed): a native modal `<dialog>` sliding from the left; closes on Escape, backdrop, Close or navigation, and returns focus to ☰. Replace when Primary Navigation is in scope.
- Home (244424:21604): saved facets and the current view persist in localStorage; "Go to Conversation" opens the conversation on its task page.
- Lead is a multi-select (decided 2026-12-22): reviews store `leadIds`; the builder uses the library checkbox list; the published page lists every lead like Figma. Data version 2 re-seeds old demo data automatically.
- Date chips read "Locks / Closes <date>" for future dates and "Locked / Closed <date>" once passed (Figma always says Locked/Closed).
- State select offers Accepting Comments (Figma "In Progress" icon), Locked and Closed; the last two use Fluent icons until Review States (8408:573) is in scope. Changing it shows a toast.
- ⋮ menu (not designed): Copy link, Move back to draft.
- The notifications pill shows a "coming later" toast until Primary Navigation and Notifications are in scope.
- Lens and Digital Review Package cards open placeholders; the task list (not designed) is card rows with assignee + status tag, and each task opens Task Execution.
- Below 1024px the cards move under the sections (single column, DOM order kept for keyboard users).
- Step 3 (Review Details): autosave with a "Saving… / Draft saved" note next to Publish; inline validation (required fields, name ≤ 120 chars, locking date today or later, closing on/after locking); Publish shows a warning toast and focuses the first invalid field, then a confirm dialog, loading button, success toast, and opens the published page. None of this is in Figma.
- Header S mark is cropped from the exported Sidekick wordmark image (`src/assets/sidekick-logo.png`), not a separate Figma asset.
- Steps other than the current one show "Start"; Review Details shows "Edit" when another step is open (Figma only shows the Review Details state).
- Textareas keep a vertical resize handle (not in Figma) for long text.
- Below 1024px the step list moves above the form as a 2-column grid; below 720px form rows stack.
- Focus ring uses `--on-primary-variant` (dark blue) instead of `--outline-container`: the light blue failed WCAG 3:1 for focus indicators, and the library "Focused" samples show a dark ring.
- Header logos are gray "logo" stand-ins until the Figma assets are exported (step 3, `download_assets`).
- Avatars show initials on a tone instead of photos (no photo assets).
- Date fields use the native date input (browser picker, locale format) styled like the Figma field.
- Added a `subtle` button variant (Fluent subtle) for header icon buttons; it is not a library variant.
- The two frames use different headers (the builder has the Sidekick logo + "Review Builder";
  the published view has a blue app icon + menu + notifications). Each screen keeps its own
  header for now, until Primary Navigation is in scope.
- Lorem ipsum and "Review Name" in the published view become a seeded review story.
