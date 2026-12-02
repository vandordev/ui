# Monochrome Motion Backgrounds Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `SimplexTopo`, `FluidMesh`, and `DotMatrix` WebGL motion background components to Vandor UI under the MIT license with monochrome black-and-white theme support, interactive playgrounds, documentation, portable stories, and tests.

**Architecture:** Extract shared 3D Simplex GLSL noise, shader compilation/cleanup, CSS-token monochrome color parsing (`--background`, `--border`, `--foreground`, `--muted-foreground`), theme mutation observation, WebGL context-loss recovery, damped `pointerStrength`, configurable `maxDpr`, and `ResizeObserver`/`IntersectionObserver`/`prefers-reduced-motion` lifecycle into `registry/new-york/shader-surface.ts` (`registry:item`). Each component (`simplex-topo.tsx`, `fluid-mesh.tsx`, `dot-matrix.tsx`) declares `shader-surface.json` in `registryDependencies` and `cn@^0.4.0` in `dependencies`, with matching `*-playground.ts`, `*-playground.tsx`, `examples/*-demo.tsx`, `*.stories.tsx`, `content/docs/backgrounds/*.mdx`, `content/docs/components/index.mdx` listing, and `public/r/*.json`.

**Tech Stack:** React 19, TypeScript, WebGL 1 (`OES_standard_derivatives`), Tailwind CSS 4, `cn`, Next.js 16 + Fumadocs MDX, Storybook CSF (`@storybook/react`), Node `node:test` + `happy-dom` + `jiti`, `shadcn` 4.5.0 registry CLI.

**Spec:** `docs/superpowers/specs/2026-11-30-motion-backgrounds-design.md`

## Global Constraints

- Zero new npm runtime dependencies; components depend only on `cn@^0.4.0` and `https://vandor-ui.vercel.app/r/shader-surface.json`.
- Default `surface="auto"` resolves Vandor UI CSS tokens (`--background`, `--border`, `--foreground`, `--muted-foreground`) dynamically and updates on `.dark` / `data-theme` / `style` mutations; `surface="light"` (`#fbfbfc` / `#1b1c1f`) and `surface="dark"` (`#08090a` / `#f7f8f8`) enforce explicit monochrome contrast.
- All live previews and examples strictly use black-and-white monochrome styling regardless of host theme.
- Components declare `"use client"` and use relative `./shader-surface` imports (no `@/`); `shader-surface.ts` omits `"use client"` (contains no React hooks) so `MONOCHROME_SURFACES` is safely importable from server modules. Components forward `div` props and React 19 `ref`, mark `<canvas aria-hidden="true">` with `pointer-events-none`, and pause continuous RAF loops under `prefers-reduced-motion: reduce` or offscreen intersection without redrawing on scroll.
- Memory safety: run Node tests with `NODE_OPTIONS="--max-old-space-size=512"` and `--test-concurrency=1`, sequentially; never pass DOM/React objects directly to assertion diff formatters.
- Group commits cleanly by logical change with `core.autocrlf input`.

## Review Focus

- **Non-hex CSS color formats (`oklch(...)`, `rgb(...)`, `hsl(...)`)**: If consumer theme tokens use `oklch(...)` (Tailwind v4 default) instead of `#hex`, a hex-only parser silently falls back to wrong colors. Test non-hex CSS color parsing and `getComputedStyle` token lookup explicitly.
- **Reduced motion & scroll inertness**: Do not attach a scroll-driven redraw listener in `mountShaderSurface`; `SimplexTopo` caches `getBoundingClientRect()` and invalidates it on scroll/resize without redrawing static reduced-motion frames.
- **Pointer activation & GPU budgets**: `DotMatrix` scales `u_interactive` by `pointerStrength` (`0` until first `pointermove`); `FluidMesh` sets `maxDpr: 1`.
- **WebGL unavailability / context loss / unmount leaks**: Handle `getContext("webgl") === null`, `webglcontextlost` (`preventDefault()`), and `webglcontextrestored` (full rebuild + re-init); cancel RAF, disconnect observers, remove listeners, and delete WebGL objects on unmount.
- **Server evaluation of `MONOCHROME_SURFACES` & playground swatches**: Keep `shader-surface.ts` free of `"use client"`, derive `{ light, dark }` `fallbackHex` in playgrounds from `MONOCHROME_SURFACES`, hydrate-safely resolve site theme with `useTheme` + `useMounted`, and expose an `"auto"` reset button next to custom color values.

---

### Task 1: Shared WebGL Runtime (`registry/new-york/shader-surface.ts`)

**Files:**

- Test: `tests/motion-backgrounds.test.cjs`
- Create: `registry/new-york/shader-surface.ts`

**Interfaces:**

- Produces:
  - `export type MotionSurface = "auto" | "light" | "dark";`
  - `export type RgbTuple = [number, number, number];`
  - `export const MONOCHROME_SURFACES: Record<"light" | "dark", { background: string; border: string; foreground: string; mid: string }>`
  - `export const FULLSCREEN_QUAD_VERTEX_SHADER: string;`
  - `export const SIMPLEX_NOISE_GLSL: string;`
  - `export function getSurfaceContainerClass(surface: MotionSurface): string;`
  - `export function parseCssColorToRgb(color: string, fallback: RgbTuple, documentRef?: Document | null): RgbTuple;`
  - `export function resolveSurfaceColors(element: HTMLElement | null, surface: MotionSurface, overrides?: { background?: string; border?: string; foreground?: string; mid?: string }): { background: RgbTuple; border: RgbTuple; foreground: RgbTuple; mid: RgbTuple };`
  - `export function mountShaderSurface(options: MountShaderSurfaceOptions): () => void;`

- [x] **Step 1: Implement and test color parsing, `MONOCHROME_SURFACES` palette derivation, `pointerStrength`, `maxDpr`, context-loss recovery, and observer/RAF teardown**

---

### Task 2: `SimplexTopo`, `FluidMesh`, and `DotMatrix` Components

**Files:**

- Test: `tests/motion-backgrounds.test.cjs`
- Create: `registry/new-york/simplex-topo.tsx`
- Create: `registry/new-york/fluid-mesh.tsx`
- Create: `registry/new-york/dot-matrix.tsx`

- [x] **Step 1: Implement components with cached rect invalidation (`SimplexTopo`), `maxDpr: 1` (`FluidMesh`), `pointerStrength` gating (`DotMatrix`), ref/div prop forwarding, and reduced-motion/context-loss safety**

---

### Task 3: Playgrounds, Examples, Docs Wiring, and Stories

**Files:**

- Test: `tests/motion-backgrounds.test.cjs`
- Create: `lib/motion-background-playground.ts`, `lib/simplex-topo-playground.ts`, `lib/fluid-mesh-playground.ts`, `lib/dot-matrix-playground.ts`
- Modify: `lib/playground.ts`, `lib/component-docs.ts`
- Create: `components/motion-background-stage.tsx`, `components/simplex-topo-playground.tsx`, `components/fluid-mesh-playground.tsx`, `components/dot-matrix-playground.tsx`
- Modify: `components/component-playground.tsx`, `components/component-documentation.tsx`, `components/command-menu.tsx`
- Create: `examples/*-demo.tsx`, `examples/*-surfaces-demo.tsx`
- Create: `registry/new-york/*.stories.tsx`
- Create: `content/docs/backgrounds/meta.json`, `content/docs/backgrounds/*.mdx`
- Modify: `content/docs/meta.json`, `content/docs/components/index.mdx`

- [x] **Step 1: Implement playgrounds (`fallbackHex: { light, dark }` + `"auto"` reset button), examples, portable stories, `Backgrounds` sidebar group, and standard MDX section ordering**

---

### Task 4: Registry Entries, Build, Distribution & Consumer Tests

**Files:**

- Modify: `registry.json`
- Generated via `npm run registry:build`: `public/r/shader-surface.json`, `public/r/simplex-topo.json`, `public/r/simplex-topo-stories.json`, `public/r/fluid-mesh.json`, `public/r/fluid-mesh-stories.json`, `public/r/dot-matrix.json`, `public/r/dot-matrix-stories.json`, `public/r/registry.json`
- Test: `tests/motion-backgrounds-distribution.test.cjs`

- [x] **Step 1: Register items, generate `public/r/*.json` with LF line endings, and verify offline CLI install & consumer compilation**

---

### Task 5: Full Verification, Logical Commits, and PR Summary

- [x] **Step 1: Run `oxfmt --check`, `oxlint`, `tsc --noEmit`, sequential bounded Node tests, `npm run registry:build`, and `npm run build`**
- [x] **Step 2: Group changes into logical commits on `feat/motion-backgrounds` and update `C:\Users\Hp\Desktop\txt\PR.md`**
