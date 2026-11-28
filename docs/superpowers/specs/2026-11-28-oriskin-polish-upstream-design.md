# Oriskin-polish upstream into Vandor UI

Date: 2026-11-28 · Status: draft, awaiting user approval.

## 1. Goal

Make Vandor's registry components look and behave like the polished fork in
`~/dev/work/shiryu/oriskin-payment-xendit/packages/ui` (read-only reference),
adopt Valcentra's color palette (`~/dev/work/ozone/valcentra/packages/brand/src/tokens.css`),
and upstream Oriskin's generic components that Vandor lacks.

## 2. What the reference shows

Oriskin's `packages/ui` is a fork of the `@vandor` registry. Ignoring formatting
(tabs, 120-col), it differs from Vandor in ~5k lines across 45 shared files. The
real changes are:

- **Motion tokens**: hard-coded durations/eases (`0.12`, `[0.22,1,0.36,1]`,
  `duration-200 ease-out`) become `--motion-fast|base|slow`, `--ease-out|in-out`
  CSS vars plus a JS mirror (`@repo/brand/motion`), zeroed under reduced motion.
- **Press layer**: Button, Select trigger and similar controls draw their surface
  on a `::before` layer that insets on press via a `--press` var animated by
  Motion. Content never scales; replaces `whileTap={{ scale: 0.96 }}` and the
  gradient `bg-linear-to-b` surfaces.
- **Per-component refinements**: e.g. tooltip blur entrance and in-place hand-off
  between triggers, larger popup offsets, reworked Dropdown/Toast/AppShell/Tabs/
  Select/Drawer/Dialog/Calendar/StatsCard internals (largest diffs, listed in the
  plan per component).
- **Dark variant**: `vandor-dark:` (`&:where(.dark, .dark *)`).

Vandor-only work that Oriskin does not have and must be kept: the DateTimePicker/
DateTimeRangePicker family (incl. styled time columns, `5c7c629`), Vandor docs,
playgrounds, examples, portable stories, registry items and tests.

## 3. Decisions

- **D1 Merge direction.** For each shared component, Oriskin's styling and
  behavior win; Vandor-only features and public contracts listed above are kept.
  Port semantic changes only, in Vandor formatting (oxfmt). Oriskin brand imports
  (`@repo/brand`, `@repo/ui-utils`, Oriskin logo/loader) never enter the registry.
- **D2 Motion tokens as one registry item `motion-tokens`.** Ships
  `lib/motion-tokens.ts` (`motionTokens` = Oriskin's `motion` values) and the
  `--motion-*`/`--ease-*` vars with the reduced-motion override via the item's
  `css`. Every component that uses them lists it in `registryDependencies`. The
  website gets the same vars in `styles/globals.css`.
- **D3 Dark variant.** Keep Vandor's `dark:` variant; translate `vandor-dark:` to
  `dark:`. Consumers already define `dark` via shadcn.
- **D4 Palette.** Replace Vandor's default `:root`/`.dark` colors in
  `styles/globals.css` with Valcentra's values (cool greys, status roles, chart
  ramp, `--viz-1..5`). Keep Vandor's radius (0.625rem), fonts, `--surface`/
  `--code`/`--selection` tokens (re-derived from the new greys) and the
  `themes.css` presets. Registry items that ship status cssVars (button, badge)
  use the Valcentra values; `chart` ships `--viz-*`.
- **D5 New components.** Upstream all generic ones: `table`, `radio-group`,
  `money`, `json-view`, `qr-code`, `copyable-id`, `collection`, `command-palette`,
  `filter-bar`, `chart`, `display-heading`, `wobble-card`. Each gets the full
  contract in `.agent/component-implementation.md` (registry item, stories item,
  docs, playground, examples, tests where behavior warrants). New deps:
  `recharts@3.11.1`, `qrcode-generator@^2.0.4`.
- **D6 Breaking changes allowed** (assumption, confirm at approval): where Oriskin
  changed a public prop/API, adopt it and add a migration note to the component
  docs instead of compatibility shims.

## 4. Simplest alternative considered

Copy Oriskin files over Vandor's wholesale and fix imports. Not enough: it would
delete the DateTimePicker family and Vandor-only fixes, bring tab formatting and
`@repo/*` imports, and break registry/docs/playground contracts that Vandor's
checks enforce. Per-component semantic port is the smallest correct path.

## 5. Not doing

- Oriskin-specific pieces: `oriskin-loader`, `oriskin-mark`, brand fonts (Plus
  Jakarta / JetBrains Mono), radius 0.8rem, `--test` test-mode role.
- Oriskin's global base rules (autofill tint, palette scrollbars, global
  `cursor: pointer`): consumer-owned global CSS; components keep their own
  `cursor-pointer` classes.
- `loading-ui` catalogue sync and `control-surfaces.stories.tsx` (Oriskin demo).
- Website redesign beyond the palette swap; no changes to Oriskin or Valcentra.

## 6. Built now on purpose

- `motion-tokens` as a shared registry item now: every later component ports
  depend on it, and retrofitting a dependency into 40 published items later is
  costlier than one item today.
- Palette swap first, so all visual checks of ported components happen against
  the final colors.

## 7. Verification

Per batch, memory-safe per `.agent/frontend-workflow.md`:

- `pnpm typecheck`; focused `node --test` files for touched behavior (512 MB
  heap, concurrency 1, 120 s deadline); `pnpm registry:build` + manifest parity;
  `pnpm storybook:build` as a story compile check.
- Visual/interaction checks in the user's primary dev server and/or local
  Storybook (URL from the user; no servers started by the agent). Light + dark,
  desktop + mobile, reduced motion for animated components.
- Final batch: full `pnpm test` (bounded), `pnpm check`, `pnpm build`, and a
  consumer install of a representative item set (existing fixture flow).

## 8. Delivery

On `main`, one commit per plan batch (user's choice). Planned batch order:
foundation (palette, `motion-tokens`) → form primitives → overlays → composite
components → autocomplete/data-grid → new components (2 batches) → integrated
gate.
