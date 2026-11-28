# Oriskin-polish upstream Implementation Plan

> **For agentic workers:** Execute inline in the current session. Steps use checkbox (- [ ]) syntax.

**Goal:** Port Oriskin's component styling/behavior into Vandor's registry, adopt Valcentra's palette, and add 12 generic components.

**Architecture:** Per-component semantic port from the read-only reference, kept in Vandor formatting and contracts. One new shared registry item (`motion-tokens`) carries motion CSS vars + JS mirror.

**Spec:** `docs/superpowers/specs/2026-11-28-oriskin-polish-upstream-design.md`

## Global Constraints

- Reference (read-only): `O=~/dev/work/shiryu/oriskin-payment-xendit/packages/ui/src/components`; palette from `~/dev/work/ozone/valcentra/packages/brand/src/tokens.css`. Never edit either.
- No `@repo/*`, Oriskin logo/loader, fonts, radius 0.8rem or `--test` in Vandor.
- `vandor-dark:` → `dark:`. `brandMotion.X` → `motionTokens.X` from `./motion-tokens`.
- Keep Vandor-only features: DateTimePicker/DateTimeRangePicker family and styled time columns (`5c7c629`), docs/playgrounds/examples/stories/tests.
- Breaking prop/API changes allowed; each one gets a "Migration" note in the component's `content/docs/components/<name>.mdx`.
- Formatting via `pnpm exec oxfmt <files>`; lint `pnpm exec oxlint <files>`.
- Memory safety (`.agent/frontend-workflow.md`): tests as
  `NODE_OPTIONS="--max-old-space-size=512" timeout -k 5 120 node --test --test-concurrency=1 tests/<file>.test.cjs`,
  one file at a time. No raising limits after OOM without asking. Typecheck/build may use 1536 MB (approved for install/build this session) with `timeout -k 5 400`.
- Visual checks: ask the user once for the primary dev server URL and whether they run `pnpm storybook`; never start servers.
- One commit per batch on `main`, message `feat(ui): <batch summary>`.

## Per-component port procedure (P)

Used by every "port" task:

0. (Adapted in Batch 2) Oriskin forked Valcentra, which forked Vandor via ozone-core _before_ the ozone upstream, so copying files drops Vandor work (e.g. Select labels). Port with a 3-way merge: base `valcentra@1856af7:packages/ui/src/components/<rel>`, theirs Oriskin (translated), ours Vandor, all oxfmt-normalized, `git merge-file`. Steps 1–2 then reduce to resolving conflicts.
1. `diff -w -B registry/new-york/<f> $O/ui/<f>` (or `$O/autocomplete|data-grid/...`); classify hunks: formatting (ignore), motion tokens, styling, behavior, API.
2. Apply non-formatting hunks; keep Vandor-only code. Translate per Global Constraints.
3. If the file now imports `./motion-tokens`, add `"https://vandor-ui.vercel.app/r/motion-tokens.json"` to the item's `registryDependencies` in `registry.json`.
4. Update the component's existing tests that pin old classes/motion values (e.g. `scale: 0.96`) to the new contract; do not delete coverage.
5. Port changed stories hunks from `$O/ui/<name>.stories.tsx` into `registry/new-york/<name>.stories.tsx` (keep `Vandor UI/<Component>` titles, relative imports).
6. Update the mdx/playground (`lib/<name>-playground.ts`) only where props/defaults changed; add Migration notes for API changes.

## Review Focus

- Reduced motion: press layer and popups must not animate when `prefers-reduced-motion` — `*-reduced-motion` tests + Tasks 2.2/3.1.
- Disabled/readOnly controls must not show press feedback (`--press` stays 0) — Task 2.1 test.
- Consumer without `motion-tokens` CSS vars: `duration-(--motion-base)` must not break — every porting item must declare the registry dependency (Task 1.2 test iterates all items).
- Dark theme contrast after palette swap (status text on `/10` surfaces) — Batch 1 visual gate.
- DateTimePicker family still renders with ported Calendar/Popover/Button — Task 4.3 reruns its tests.

---

## Batch 1: Foundation

Goal: final colors and motion tokens in place. Deps: none. Gate: Task tests pass, `pnpm typecheck`, `pnpm registry:build`, site checked light+dark by the user's URL.

### Task 1.1: Valcentra palette

**Files:** Modify `styles/globals.css` (`:root` and `.dark` blocks, lines ~71–185 and `@theme inline`).

- [ ] Replace each color var present in Valcentra's first `:root` / `.dark` blocks with its value; add `--viz-1..5` and `--color-viz-1..5` theme mappings. Keep `--radius`, fonts.
- [ ] Re-derive Vandor-only tokens: `--surface` light `#f5f6f7` / dark `#101113`; `--surface-foreground` light `var(--foreground)` / dark `#8f939b`; `--code-highlight` light `#f0f1f3` / dark `#1c1d20`; `--code-number` light `#5f636b` / dark `#8f939b`; `--selection` = `--primary`, `--selection-foreground` = `--primary-foreground` per theme.
- [ ] Verify: `grep -c oklch styles/globals.css` shows only non-palette uses left; `pnpm typecheck`.

### Task 1.2: `motion-tokens` registry item

**Files:** Create `registry/new-york/motion-tokens.ts`, `tests/motion-tokens.test.cjs`; modify `registry.json`, `styles/globals.css`.
**Produces:** `export const motionTokens = { fast: 0.12, base: 0.2, slow: 0.32, easeOut: [0.22, 1, 0.36, 1], easeInOut: [0.65, 0, 0.35, 1] } as const;` and CSS vars `--motion-fast: 120ms; --motion-base: 200ms; --motion-slow: 320ms; --ease-out: cubic-bezier(0.22, 1, 0.36, 1); --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)`.

- [ ] Write test: item `motion-tokens` exists, type `registry:ui`, `cssVars.light` holds the five vars with the exact values above; `motionTokens` (loaded via jiti) equals the values above; and for every item whose files contain `./motion-tokens` import, `registryDependencies` includes the motion-tokens URL.
- [ ] Run → FAIL (item missing).
- [ ] Add the file, the item (`cssVars.light`), the same vars + `@media (prefers-reduced-motion: reduce)` zeroing of the three durations in `styles/globals.css`.
- [ ] Try adding the reduced-motion rule to the item's `css` field; run `pnpm registry:build`. If rejected or not emitted in `public/r/motion-tokens.json`, remove it (components already honor reduced motion).
- [ ] Run test → PASS.

### Task 1.3: Status cssVars on Valcentra values

**Files:** Modify `registry.json` (button, badge `cssVars`), `tests/badge-distribution.test.cjs`, `tests/button-loading-distribution.test.cjs` if they pin values.

- [ ] Set badge/button light/dark status values (`destructive-foreground`, `*-text`, `success|info|warning*`) to Valcentra hex; run both tests → PASS.
- [ ] Gate + commit `feat(ui): valcentra palette and motion tokens`.

## Batch 2: Form primitives

Goal: P applied to button (+`loading-arc`), badge, input, input-group, input-amount, input-otp, input-password, input-phone, input-search, input-secret, field-outline, textarea, select, checkbox, switch. Deps: Batch 1. Invalidates: none. Gate: tests `button-*`, `badge*`, `input-*`, `select*`, `checkbox*`, `switch*` pass; typecheck; `pnpm storybook:build`; visual: press feedback, focus ring, invalid, disabled, dark.

### Task 2.1: Button press layer

- [ ] Test in `tests/button-motion.test.cjs`: default `whileTap` is `{ "--press": 1 }`, transition `{ duration: motionTokens.fast, ease: motionTokens.easeOut }`; disabled/`isLoading` renders without `whileTap`; base class contains `before:inset-x-[calc(var(--press)*min(4px,6%))]`.
- [ ] Run → FAIL; apply P to `button.tsx`, `loading-arc.tsx`; run → PASS.

### Task 2.2: Select trigger and popup

- [ ] Extend `tests/select.test.cjs`: trigger animate uses `"--press"` (0 when disabled/readOnly), icon uses `duration-(--motion-base)`. FAIL → P → PASS.

### Task 2.3: Remaining primitives

- [ ] P on badge, input family, field-outline, textarea, checkbox, switch; rerun each listed test file; fix pinned expectations.
- [ ] Gate + commit `feat(ui): oriskin polish for form primitives`.

## Batch 3: Overlays

Goal: P on tooltip, popover, dialog, drawer, dropdown, toast, toast-utils, toast-tanstack-query. Deps: Batch 1–2. Invalidates: Batch 2 Select popup visuals. Gate: `tooltip*`, `popover*`, `dialog*`, `drawer*`, `dropdown*`, `toast-*`, `overlay-*` tests pass; storybook build; visual: open/close, nested drawers, toast stack swipe, tooltip hand-off between adjacent triggers, mobile.

### Task 3.1: Tooltip

- [ ] Test (`tests/tooltip.test.cjs`): side offsets are 6px; hidden pose has `filter: "blur(3px)"` only when not `instant`; reduced motion → no blur/offset. FAIL → P → PASS.

### Task 3.2: Dialog, Drawer, Popover

- [ ] P; durations come from `motionTokens` (dialog panel open `slow`, close `base`). Rerun tests.

### Task 3.3: Dropdown and Toast

- [ ] P (largest diffs: 354 and 322 lines); record any API change as Migration note. Rerun tests.
- [ ] Gate + commit `feat(ui): oriskin polish for overlays`.

## Batch 4: Composite components

Goal: P on tabs, accordion, calendar, date-picker(+utils), date-range-picker, date-time, app-shell, page-header, page-container, stats-card(+badge), empty, error-state(-base/-details), loading(+variants), blobatar, boring-avatar. Deps: 1–3. Invalidates: DateTimePicker evidence (shares calendar/popover/button). Gate: matching tests + `date-time-*` tests pass; storybook build; visual incl. AppShell collapsed/expanded/mobile.

### Task 4.1: Tabs, Accordion, Loading, StatsCard (motion-heavy)

- [ ] P; rerun `tabs*`, `accordion`, `loading`, `stats-card*` incl. reduced-motion tests.

### Task 4.2: AppShell, PageHeader, PageContainer, Empty, ErrorState, avatars

- [ ] P (AppShell diff 589 lines; keep Vandor nav/user contracts from ozone upstream unless Oriskin changed them deliberately → Migration note). Rerun tests.

### Task 4.3: Calendar and date pickers

- [ ] P on calendar, date-picker(+utils), date-range-picker, date-time; then align `date-time-picker*.tsx` / `date-time-range-picker.tsx` classes with the ported Calendar/Popover (no Oriskin equivalent). Rerun `calendar`, `date-picker-*`, `date-time*` tests.
- [ ] Gate + commit `feat(ui): oriskin polish for composite components`.

## Batch 5: Autocomplete and DataGrid

Goal: P on `$O/autocomplete/*` and `$O/data-grid/*` mapped to `registry/new-york/autocomplete-*.ts(x)` / `data-grid-*.ts(x)` / `use-*.ts`. Deps: 1–4. Gate: all `autocomplete-*` and `data-grid-*` tests (one at a time), typecheck, storybook build, visual: popup, pagination, selection.

- [ ] Task 5.1: Autocomplete P; rerun tests.
- [ ] Task 5.2: DataGrid P (`use-data-grid.ts` 591-line diff: port behavior, keep the consumer-owned source adapter); rerun tests.
- [ ] Gate + commit `feat(ui): oriskin polish for autocomplete and data grid`.

## Batch 6: New components A

Goal: add `display-heading`, `table`, `money`, `copyable-id`, `json-view`, `qr-code`, `radio-group`. Deps: 1. Gate: each new test passes, `registry-stories*` and `component-docs` tests pass, `pnpm registry:build`, storybook build, visual of each docs page.

Per component (task N per component), following `.agent/component-implementation.md` and `registry-distribution.md`:

- [ ] Copy `$O/ui/<name>.tsx` → `registry/new-york/<name>.tsx` with Global Constraints translations; add item + `<name>-stories` item to `registry.json` (deps: `cn`, plus `qrcode-generator@^2.0.4` for qr-code, `@base-ui/react`/`motion` for radio-group).
- [ ] Stories from `$O/ui/<name>.stories.tsx` → `registry/new-york/<name>.stories.tsx`.
- [ ] `content/docs/components/<name>.mdx` + `meta.json` entry, `lib/<name>-playground.ts` + `components/<name>-playground.tsx`, `examples/<name>-demo.tsx`.
- [ ] `tests/<name>.test.cjs`: render with jiti and assert the behavior that types can't prove — money formatting (IDR, negative, zero), copyable-id copy + feedback state, json-view nesting/escaping, qr-code renders an SVG for given value, radio-group selection + disabled.
- [ ] `pnpm add qrcode-generator@^2.0.4` (1536 MB, bounded).
- [ ] Gate + commit `feat(ui): add table, money, json-view and other primitives`.

## Batch 7: New components B

Goal: add `collection`, `filter-bar`, `command-palette`, `chart`, `wobble-card` with the Batch 6 per-component steps. Deps: 1, 6. Gate as Batch 6.

- [ ] `pnpm add recharts@3.11.1`; chart item ships `--viz-1..5` cssVars (light/dark Valcentra values) and `--color-viz-*` theme vars.
- [ ] Tests: collection selection/empty state, filter-bar apply/clear, command-palette open + filtering + keyboard select, chart renders series with `chartRamp` colors, wobble-card has no motion under reduced motion.
- [ ] Gate + commit `feat(ui): add collection, filter bar, command palette, chart, wobble card`.

## Batch 8: Integrated gate

Deps: all. Re-establishes all earlier evidence.

- [ ] `pnpm typecheck`; `pnpm check`.
- [ ] Full test suite one file at a time: `for f in tests/*.test.cjs; do NODE_OPTIONS="--max-old-space-size=512" timeout -k 5 120 node --test --test-concurrency=1 "$f" || echo "FAIL $f"; done`.
- [ ] `pnpm build` (includes `registry:build`); `git status` shows `public/r` regenerated and committed.
- [ ] `pnpm storybook:build`, then `rm -rf storybook-static`.
- [ ] Consumer check via existing `tests/consumer-compatibility.test.cjs` and `registry-stories-distribution.test.cjs`.
- [ ] Final visual pass (user URL): home gallery, 5 representative docs pages, light/dark, mobile.
- [ ] Commit `chore(ui): regenerate registry for oriskin polish`; report verified vs not-verified.
