# Design Spec: Monochrome Motion Background Components for Vandor UI

**Date:** 2026-11-30
**Target Repository:** `G:\project\ui` (Vandor UI)
**Branch:** `feat/motion-backgrounds`

---

## 1. Purpose and Scope

Contribute three author-owned WebGL motion background components to Vandor UI under the MIT license as installable, monochrome, reduced-motion-aware registry components:

1. **Simplex Topo** (`simplex-topo`, component `SimplexTopo`)
2. **Fluid Mesh** (`fluid-mesh`, component `FluidMesh`)
3. **Dot Matrix** (`dot-matrix`, component `DotMatrix`)

All components integrate with Vandor UI's registry, documentation (`Backgrounds` sidebar group + `Components` index grid), playgrounds, examples, portable Storybook stories, and regression test suite.

---

## 2. Architecture and Packaging

### 2.1 Shared WebGL Runtime (`shader-surface`)

Extract shared WebGL and theme-resolution infrastructure into `registry/new-york/shader-surface.ts` (without `"use client"` because it exports pure constants/helpers and contains no React hooks, allowing safe server-side import of `MONOCHROME_SURFACES` alongside client-side mounting) and register it in `registry.json` as:

- **Name:** `shader-surface`
- **Type:** `registry:item`
- **File target:** `{ "path": "registry/new-york/shader-surface.ts", "type": "registry:ui" }`
- **External npm dependencies:** none (uses browser WebGL 1, `ResizeObserver`, `IntersectionObserver`, `MutationObserver`, `matchMedia`).

`shader-surface.ts` owns:

- `SIMPLEX_NOISE_GLSL`: shared GLSL 3D Simplex noise (`snoise(vec3 v)`) block.
- `FULLSCREEN_QUAD_VERTEX_SHADER`: shared fullscreen quad vertex shader (`attribute vec2 a_position`).
- `RgbTuple`: `[number, number, number]` normalized in `0..1`.
- `MotionSurface`: `"auto" | "light" | "dark"`.
- `MONOCHROME_SURFACES`: exact Vandor UI monochrome hex palettes matching `styles/globals.css`:
  - `light`: `{ background: "#fbfbfc", border: "#e2e3e7", foreground: "#1b1c1f", mid: "#5f636b" }`
  - `dark`: `{ background: "#08090a", border: "#26282c", foreground: "#f7f8f8", mid: "#8f939b" }`
- `parseCssColorToRgb(color: string, fallback: RgbTuple, documentRef?: Document | null): RgbTuple`:
  - Fast path for 3-digit and 6-digit hex strings (`#fff`, `#1b1c1f`).
  - General CSS color parser using an offscreen `1x1` Canvas 2D `fillStyle` normalizer for `rgb(...)`, `rgba(...)`, `oklch(...)`, `hsl(...)`, and named colors, falling back cleanly when Canvas 2D is unavailable (SSR / Happy DOM).
- `resolveSurfaceColors(element: HTMLElement | null, surface: MotionSurface, overrides)`:
  - When `surface === "light"` or `"dark"`, uses `DEFAULT_SURFACE_PALETTES` derived from `MONOCHROME_SURFACES[surface]`.
  - When `surface === "auto"`, detects `.dark` or `data-theme="dark"` on `document.documentElement` (for fallback defaults) and reads computed CSS variables `--background`, `--border`, `--foreground`, and `--muted-foreground` from `getComputedStyle(element ?? document.documentElement)` so consumer theme customizations work seamlessly.
  - Applies explicit override strings when provided.
- `mountShaderSurface(options)`:
  - Manages WebGL 1 context creation (`{ alpha: true, antialias: true }`), optional `OES_standard_derivatives` extension loading, shader compilation (`COMPILE_STATUS`) and program linking (`LINK_STATUS`) with complete cleanup on failure, fullscreen quad vertex buffer, `ResizeObserver` with configurable `maxDpr` (default `2`), `IntersectionObserver` (pauses `requestAnimationFrame` when offscreen, defaulting to visible when `IntersectionObserver` is unavailable), `window.matchMedia("(prefers-reduced-motion: reduce)")` static rendering without scroll-driven redraws, `MutationObserver` on `document.documentElement` (`class`, `data-theme`, `style`) to refresh tokens immediately on theme toggle, damped pointer tracking (`window` `pointermove` listener, `passive: true`) with damped `pointerStrength` (`0` until first `pointermove`, easing toward `1`), `webglcontextlost` (`preventDefault()`) / `webglcontextrestored` (full WebGL rebuild via `onInit`, `onResize`, and `startLoop`), and deterministic disposal of RAF, observers, listeners, buffer, shaders, and program on unmount.
- `getSurfaceContainerClass(surface: MotionSurface)`:
  - `"auto"` -> `"bg-background text-foreground"`
  - `"light"` -> `"bg-[#fbfbfc] text-[#1b1c1f]"`
  - `"dark"` -> `"bg-[#08090a] text-[#f7f8f8]"`

### 2.2 Registry Components

Each of the three public components lives in `registry/new-york/<name>.tsx` (`type: "registry:ui"`), starts with `"use client";`, imports `cn` from `"cn"` and helpers relatively from `"./shader-surface"`, forwards native `div` props and React 19 `ref`, sets `data-slot="<name>"` and `data-surface={surface}`, renders `<canvas aria-hidden="true" ... />` with `pointer-events-none`, and places `children` inside `<div className="relative z-10 h-full w-full">`.

All three declare:

- `"dependencies": ["cn@^0.4.0"]`
- `"registryDependencies": ["https://vandor-ui.vercel.app/r/shader-surface.json"]`

#### `SimplexTopo` (`registry/new-york/simplex-topo.tsx`)

- Renders 2-octave 3D Simplex noise contour lines using `OES_standard_derivatives` (`fwidth`) with analytical screen-space fallback (`0.035 * u_lines`), cached `getBoundingClientRect()` invalidated on scroll/resize (without redrawing on scroll in `prefers-reduced-motion`), and damped pointer warp.
- Props (extending `ComponentProps<"div">`):
  - `surface?: MotionSurface` (default `"auto"`)
  - `lineColor?: string` (optional CSS/hex override; defaults to resolved `--muted-foreground`)
  - `opacity?: number` (default `0.28`)
  - `speed?: number` (default `0.05`)
  - `scale?: number` (default `1.15`)
  - `lines?: number` (default `7.5`)
  - `lineWidth?: number` (default `1.2`)
  - `interactive?: boolean` (default `true`)
  - `position?: "absolute" | "fixed"` (default `"absolute"`)

#### `FluidMesh` (`registry/new-york/fluid-mesh.tsx`)

- Renders double domain-warped 3D Simplex FBM silk folds with radial vignette, screen-space dithering to eliminate 8-bit monochrome banding, and `maxDpr: 1` to bound fragment shader cost on high-DPI displays.
- Props (extending `ComponentProps<"div">`):
  - `surface?: MotionSurface` (default `"auto"`)
  - `baseColor?: string` (defaults to resolved `--background`)
  - `secondaryColor?: string` (defaults to resolved `--border`)
  - `primaryColor?: string` (defaults to resolved `--muted-foreground`)
  - `speed?: number` (default `0.08`)
  - `scale?: number` (default `1.3`)
  - `intensity?: number` (default `0.75`)
  - `interactive?: boolean` (default `true`)

#### `DotMatrix` (`registry/new-york/dot-matrix.tsx`)

- Renders an anti-aliased signed-distance-field dot matrix modulated by 3D Simplex wave height and a damped radial cursor proximity pulse gated by `pointerStrength` (`0` until first `pointermove`).
- Props (extending `ComponentProps<"div">`):
  - `surface?: MotionSurface` (default `"auto"`)
  - `baseColor?: string` (defaults to resolved `--border`)
  - `pulseColor?: string` (defaults to resolved `--foreground`)
  - `spacing?: number` (default `26`)
  - `dotScale?: number` (default `0.34`)
  - `speed?: number` (default `0.35`)
  - `interactive?: boolean` (default `true`)

---

## 3. Monochrome Live Previews, Playgrounds, Examples, and Stories

- **Live Previews & Examples:** Strictly black-and-white monochrome using Vandor UI's surface/foreground inheritance. Switching Vandor UI's light/dark mode updates `"auto"` previews dynamically, while `"light"` and `"dark"` surface controls maintain high-contrast polarity regardless of host theme.
- **Playgrounds:**
  - `lib/motion-background-playground.ts`, `lib/simplex-topo-playground.ts`, `lib/fluid-mesh-playground.ts`, `lib/dot-matrix-playground.ts`
  - `components/motion-background-stage.tsx`, `components/simplex-topo-playground.tsx`, `components/fluid-mesh-playground.tsx`, `components/dot-matrix-playground.tsx`
  - `lib/playground.ts` (`kind: "color"`, `fallbackHex: { light, dark }` derived from `MONOCHROME_SURFACES`) and `components/component-playground.tsx` (`flushPreview`, theme/surface-aware color swatch using `useTheme` + `useMounted`, and an inline `"auto"` button to restore a customized color without resetting other controls).
  - Wired into `lib/component-docs.ts` and `components/component-documentation.tsx`.
  - Every exposed control updates both the live preview and the generated TSX snippet; defaults are omitted cleanly; `Reset` restores all initial values. `SimplexTopo` keeps `position="absolute"` inside the playground stage while documenting `position="fixed"` in Usage and Props.
- **Examples:**
  - `examples/simplex-topo-demo.tsx` (`SimplexTopoDemo`) and `examples/simplex-topo-surfaces-demo.tsx` (`SimplexTopoSurfacesDemo`)
  - `examples/fluid-mesh-demo.tsx` (`FluidMeshDemo`) and `examples/fluid-mesh-surfaces-demo.tsx` (`FluidMeshSurfacesDemo`)
  - `examples/dot-matrix-demo.tsx` (`DotMatrixDemo`) and `examples/dot-matrix-surfaces-demo.tsx` (`DotMatrixSurfacesDemo`)
- **Portable Stories (`registry/new-york/*.stories.tsx` + `*-stories` items):**
  - `simplex-topo.stories.tsx`, `fluid-mesh.stories.tsx`, `dot-matrix.stories.tsx` with `Vandor UI/Simplex Topo`, `Vandor UI/Fluid Mesh`, `Vandor UI/Dot Matrix` titles, `Playground` controls, and `MonochromeSurfaces` comparison stories.

---

## 4. Documentation and Discoverability

- Sidebar group `content/docs/backgrounds/` (`meta.json`: `"Backgrounds"`, pages `["simplex-topo", "fluid-mesh", "dot-matrix"]`) placed between `(root)` and `components` in `content/docs/meta.json`.
- `content/docs/components/index.mdx` includes `## Backgrounds` and `<ComponentsList folderName="Backgrounds" />` so backgrounds are discoverable from the `/docs/components` index without duplicating sidebar entries.
- `components/command-menu.tsx` maps `/docs/backgrounds/*` alongside component pages.
- Each MDX page follows the standard Vandor UI section order (`Playground`, `Installation`, `Dependencies`, `Usage`, `Examples`, `Storybook Stories (Optional)`, `Behavior & Accessibility`, `Origin`, `Props`, `Source`) without duplicating generated installation sections.

---

## 5. Verification, Git Workflow, and Deliverables

- **Automated Verification:**
  - Runtime tests (`tests/motion-backgrounds.test.cjs`): color parsing & theme resolution without `secondary`, `shader-surface.ts` server-safe module boundary, `surface="auto|light|dark"` + override props, `prefers-reduced-motion` static draw without continuous RAF or scroll redraws, `pointerStrength` zero-start & damping, `maxDpr: 1` for `FluidMesh`, cached `getBoundingClientRect()` on `SimplexTopo`, `webglcontextlost` / `webglcontextrestored` recovery, WebGL unavailability graceful fallback, cleanup on unmount, native `div` prop & ref forwarding, playground code/preview parity + `{ light, dark }` swatch + `"auto"` reset button, docs generation & discoverability, and Storybook composition.
  - Distribution tests (`tests/motion-backgrounds-distribution.test.cjs`): `registry.json` & `public/r/*.json` parity, relative `./shader-surface` imports, no `@/` imports in distributed files, `*-stories` items free of core/package deps, offline `shadcn` CLI install and consumer TypeScript compilation under divergent aliases (`~/widgets/controls/*`).
  - Repository checks (sequential, memory-bounded): `oxfmt --check` + `oxlint` (`ultracite check`), `tsc --noEmit`, `node --test --test-concurrency=1`, `npm run registry:build`, and `npm run build`.
- **Git Commits:** Logical commits on `feat/motion-backgrounds` with `core.autocrlf input`.
