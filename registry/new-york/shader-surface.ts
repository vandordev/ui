export type MotionSurface = "auto" | "light" | "dark";

export type RgbTuple = [number, number, number];

export interface SurfaceColorPalette {
  background: RgbTuple;
  mid: RgbTuple;
  foreground: RgbTuple;
  border: RgbTuple;
}

export interface SurfaceColorOverrides {
  background?: string;
  mid?: string;
  foreground?: string;
  border?: string;
}

export const MONOCHROME_SURFACES = {
  dark: {
    background: "#08090a",
    border: "#26282c",
    foreground: "#f7f8f8",
    mid: "#8f939b",
  },
  light: {
    background: "#fbfbfc",
    border: "#e2e3e7",
    foreground: "#1b1c1f",
    mid: "#5f636b",
  },
} as const;

export const FULLSCREEN_QUAD_VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

export const SIMPLEX_NOISE_GLSL = `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    i = mod289(i);
    vec4 p = permute(permute(permute(
               i.z + vec4(0.0, i1.z, i2.z, 1.0))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0))
             + i.x + vec4(0.0, i1.x, i2.x, 1.0));

    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
`;

const noop = () => {
  /* WebGL fallback cleanup */
};

export const getSurfaceContainerClass = (surface: MotionSurface): string => {
  if (surface === "light") {
    return "bg-[#fbfbfc] text-[#1b1c1f]";
  }
  if (surface === "dark") {
    return "bg-[#08090a] text-[#f7f8f8]";
  }
  return "bg-background text-foreground";
};

const parseHexRgb = (hex: string): RgbTuple | null => {
  const full =
    hex.length === 3 ? [...hex].map((char) => `${char}${char}`).join("") : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return null;
  }
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  return [r, g, b];
};

const parseRgbFunction = (clean: string): RgbTuple | null => {
  const rgbMatch = clean.match(
    /^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,/]\s*[0-9.]+%?)?\s*\)$/i
  );
  if (!rgbMatch) {
    return null;
  }
  const [r, g, b] = [rgbMatch[1], rgbMatch[2], rgbMatch[3]].map((token) => {
    if (!token) {
      return Number.NaN;
    }
    const numeric = Number.parseFloat(token);
    return token.endsWith("%")
      ? Math.min(1, Math.max(0, numeric / 100))
      : Math.min(1, Math.max(0, numeric / 255));
  });
  if (
    r !== undefined &&
    g !== undefined &&
    b !== undefined &&
    Number.isFinite(r) &&
    Number.isFinite(g) &&
    Number.isFinite(b)
  ) {
    return [r, g, b];
  }
  return null;
};

const parseDirectRgb = (color: string): RgbTuple | null => {
  const clean = color.trim();
  if (!clean) {
    return null;
  }
  if (clean.startsWith("#")) {
    return parseHexRgb(clean.slice(1));
  }
  return parseRgbFunction(clean);
};

const normalizeColorViaCanvas = (
  color: string,
  doc: Document
): string | null => {
  try {
    const canvas = doc.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return null;
    }
    ctx.fillStyle = "#010203";
    ctx.fillStyle = color;
    const firstPass = String(ctx.fillStyle);
    ctx.fillStyle = "#fefefd";
    ctx.fillStyle = color;
    const secondPass = String(ctx.fillStyle);
    return firstPass === secondPass ? firstPass : null;
  } catch {
    return null;
  }
};

export const parseCssColorToRgb = (
  color: string,
  fallback: RgbTuple,
  documentRef?: Document | null
): RgbTuple => {
  const direct = parseDirectRgb(color);
  if (direct) {
    return direct;
  }

  let doc: Document | null = null;
  if (documentRef !== undefined) {
    doc = documentRef;
  } else if (typeof document !== "undefined") {
    doc = document;
  }
  if (!doc) {
    return fallback;
  }

  const normalized = normalizeColorViaCanvas(color, doc);
  return normalized ? (parseDirectRgb(normalized) ?? fallback) : fallback;
};

const applyOverrides = (
  palette: SurfaceColorPalette,
  overrides: SurfaceColorOverrides | undefined,
  doc: Document | null
): SurfaceColorPalette => {
  if (!overrides) {
    return palette;
  }
  const resolveRole = (value: string | undefined, fallback: RgbTuple) =>
    value ? parseCssColorToRgb(value, fallback, doc) : fallback;
  return {
    background: resolveRole(overrides.background, palette.background),
    border: resolveRole(overrides.border, palette.border),
    foreground: resolveRole(overrides.foreground, palette.foreground),
    mid: resolveRole(overrides.mid, palette.mid),
  };
};

const ZERO_RGB: RgbTuple = [0, 0, 0];

const buildSurfacePalette = (
  tokens: Record<keyof SurfaceColorPalette, string>
): SurfaceColorPalette => ({
  background: parseHexRgb(tokens.background.slice(1)) ?? ZERO_RGB,
  border: parseHexRgb(tokens.border.slice(1)) ?? ZERO_RGB,
  foreground: parseHexRgb(tokens.foreground.slice(1)) ?? ZERO_RGB,
  mid: parseHexRgb(tokens.mid.slice(1)) ?? ZERO_RGB,
});

const DEFAULT_SURFACE_PALETTES: Record<"light" | "dark", SurfaceColorPalette> =
  {
    dark: buildSurfacePalette(MONOCHROME_SURFACES.dark),
    light: buildSurfacePalette(MONOCHROME_SURFACES.light),
  };

export const resolveSurfaceColors = (
  element: HTMLElement | null,
  surface: MotionSurface,
  overrides?: SurfaceColorOverrides
): SurfaceColorPalette => {
  const doc =
    element?.ownerDocument ??
    (typeof document === "undefined" ? null : document);
  const root = doc?.documentElement ?? null;
  const isDarkTheme =
    surface === "dark" ||
    (surface === "auto" &&
      Boolean(
        root?.classList.contains("dark") || root?.dataset.theme === "dark"
      ));
  const defaultPalette =
    DEFAULT_SURFACE_PALETTES[isDarkTheme ? "dark" : "light"];

  if (surface !== "auto") {
    return applyOverrides(defaultPalette, overrides, doc);
  }

  const target = element ?? root;
  const computed =
    target && typeof getComputedStyle === "function"
      ? getComputedStyle(target)
      : null;

  const readToken = (tokenName: string, fallback: RgbTuple): RgbTuple => {
    const raw = computed?.getPropertyValue(tokenName).trim() ?? "";
    return raw ? parseCssColorToRgb(raw, fallback, doc) : fallback;
  };

  return applyOverrides(
    {
      background: readToken("--background", defaultPalette.background),
      border: readToken("--border", defaultPalette.border),
      foreground: readToken("--foreground", defaultPalette.foreground),
      mid: readToken("--muted-foreground", defaultPalette.mid),
    },
    overrides,
    doc
  );
};

const compileShader = (
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null => {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};

interface WebGLSurfaceResources {
  buffer: WebGLBuffer;
  fs: WebGLShader;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  vs: WebGLShader;
}

const createWebGLResources = (
  canvas: HTMLCanvasElement,
  vertexShader: string,
  fragmentShader: string,
  extensions: readonly string[]
): WebGLSurfaceResources | null => {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) {
    return null;
  }

  for (const extension of extensions) {
    gl.getExtension(extension);
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexShader);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShader);
  if (!vs || !fs) {
    if (vs) {
      gl.deleteShader(vs);
    }
    if (fs) {
      gl.deleteShader(fs);
    }
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(program, "a_position");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  return { buffer, fs, gl, program, vs };
};

export interface ShaderDrawContext {
  canvas: HTMLCanvasElement;
  dpr: number;
  elapsed: number;
  gl: WebGLRenderingContext;
  pointerStrength: number;
  pointerX: number;
  pointerY: number;
  prefersReduced: boolean;
  program: WebGLProgram;
}

export interface ShaderResizeContext {
  canvas: HTMLCanvasElement;
  dpr: number;
  gl: WebGLRenderingContext;
  height: number;
  width: number;
}

export interface MountShaderSurfaceOptions {
  canvas: HTMLCanvasElement;
  extensions?: readonly string[];
  fragmentShader: string;
  getSpeed?: () => number;
  initialTimeOrigin?: number;
  isInteractive?: () => boolean;
  maxDpr?: number;
  onDraw: (context: ShaderDrawContext) => void;
  onInit?: (gl: WebGLRenderingContext, program: WebGLProgram) => void;
  onResize?: (context: ShaderResizeContext) => void;
  onThemeChange?: () => void;
  pointerDamping?: number;
  position?: "absolute" | "fixed";
  registerRedraw?: (redraw: (() => void) | null) => void;
  vertexShader: string;
}

interface PointerState {
  active: boolean;
  strength: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
}

interface SurfaceObserverConfig {
  canvas: HTMLCanvasElement;
  drawIfReduced: () => void;
  isInteractive: () => boolean;
  mediaQuery: MediaQueryList | null;
  onMotionChange: () => void;
  onResizeEvent: () => void;
  onThemeChange?: () => void;
  onVisibilityChange: (visible: boolean) => void;
  pointer: PointerState;
  position: "absolute" | "fixed";
}

const attachSurfaceObservers = ({
  canvas,
  drawIfReduced,
  isInteractive,
  mediaQuery,
  onMotionChange,
  onResizeEvent,
  onThemeChange,
  onVisibilityChange,
  pointer,
  position,
}: SurfaceObserverConfig): (() => void) => {
  const resizeObserver =
    typeof ResizeObserver === "function" && position === "absolute"
      ? new ResizeObserver(onResizeEvent)
      : null;
  resizeObserver?.observe(canvas);
  window.addEventListener("resize", onResizeEvent);

  const onPointerMove = (event: PointerEvent) => {
    if (!isInteractive()) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    pointer.active = true;
    pointer.tx = (event.clientX - rect.left) / Math.max(rect.width, 1);
    pointer.ty = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const intersectionObserver =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          (entries) => {
            onVisibilityChange(entries[0]?.isIntersecting ?? true);
          },
          { threshold: 0 }
        )
      : null;
  intersectionObserver?.observe(canvas);

  mediaQuery?.addEventListener("change", onMotionChange);

  const doc = canvas.ownerDocument;
  const themeObserver =
    typeof MutationObserver === "function" && doc?.documentElement
      ? new MutationObserver(() => {
          onThemeChange?.();
          drawIfReduced();
        })
      : null;
  if (doc?.documentElement) {
    themeObserver?.observe(doc.documentElement, {
      attributeFilter: ["class", "data-theme", "style"],
      attributes: true,
    });
  }

  return () => {
    intersectionObserver?.disconnect();
    resizeObserver?.disconnect();
    themeObserver?.disconnect();
    mediaQuery?.removeEventListener("change", onMotionChange);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("resize", onResizeEvent);
  };
};

export const mountShaderSurface = ({
  canvas,
  extensions = [],
  fragmentShader,
  getSpeed = () => 0.05,
  initialTimeOrigin,
  isInteractive = () => true,
  maxDpr = 2,
  onDraw,
  onInit,
  onResize,
  onThemeChange,
  pointerDamping = 0.05,
  position = "absolute",
  registerRedraw,
  vertexShader,
}: MountShaderSurfaceOptions): (() => void) => {
  let resources = createWebGLResources(
    canvas,
    vertexShader,
    fragmentShader,
    extensions
  );
  if (!resources) {
    return noop;
  }

  onInit?.(resources.gl, resources.program);

  const pointer: PointerState = {
    active: false,
    strength: 0,
    tx: 0.5,
    ty: 0.5,
    x: 0.5,
    y: 0.5,
  };
  const resetPointer = () => {
    pointer.active = false;
    pointer.strength = 0;
    pointer.tx = 0.5;
    pointer.ty = 0.5;
    pointer.x = 0.5;
    pointer.y = 0.5;
  };
  const getDpr = () => Math.min(window.devicePixelRatio || 1, maxDpr);
  let dpr = getDpr();
  const mediaQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  let prefersReduced = mediaQuery?.matches ?? false;
  let rafId = 0;
  let isVisible = true;
  const nowStart = typeof performance === "undefined" ? 0 : performance.now();
  const origin = initialTimeOrigin ?? nowStart;
  let simPhase = (nowStart - origin) * 0.001 * getSpeed();
  let lastNow = nowStart;

  const drawFrame = (now: number) => {
    if (!resources) {
      return;
    }
    const { gl, program } = resources;
    const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
    lastNow = now;
    if (prefersReduced) {
      resetPointer();
    } else {
      simPhase += dt * getSpeed();
      pointer.x += (pointer.tx - pointer.x) * pointerDamping;
      pointer.y += (pointer.ty - pointer.y) * pointerDamping;
      const targetStrength = pointer.active && isInteractive() ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * pointerDamping;
    }

    onDraw({
      canvas,
      dpr,
      elapsed: prefersReduced ? 0 : simPhase,
      gl,
      pointerStrength: pointer.strength,
      pointerX: pointer.x,
      pointerY: pointer.y,
      prefersReduced,
      program,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  const drawIfReduced = () => {
    if (prefersReduced && isVisible) {
      drawFrame(performance.now());
    }
  };

  const resize = (redrawOnReducedMotion: boolean) => {
    if (!resources) {
      return;
    }
    const { gl } = resources;
    dpr = getDpr();
    const rect = canvas.getBoundingClientRect();
    const targetWidth =
      position === "absolute"
        ? rect.width || canvas.clientWidth || window.innerWidth
        : window.innerWidth;
    const targetHeight =
      position === "absolute"
        ? rect.height || canvas.clientHeight || window.innerHeight
        : window.innerHeight;
    canvas.width = Math.max(1, Math.floor(targetWidth * dpr));
    canvas.height = Math.max(1, Math.floor(targetHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    onResize?.({
      canvas,
      dpr,
      gl,
      height: canvas.height,
      width: canvas.width,
    });
    if (redrawOnReducedMotion) {
      drawIfReduced();
    }
  };

  resize(false);

  const render = (now: number) => {
    drawFrame(now);
    rafId =
      resources && !prefersReduced && isVisible
        ? requestAnimationFrame(render)
        : 0;
  };

  const startLoop = () => {
    if (!resources) {
      return;
    }
    lastNow = performance.now();
    if (prefersReduced) {
      drawFrame(lastNow);
      return;
    }
    if (!rafId && isVisible) {
      rafId = requestAnimationFrame(render);
    }
  };

  const onContextLost = (event: Event) => {
    event.preventDefault();
    resources = null;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  const onContextRestored = () => {
    const nextResources = createWebGLResources(
      canvas,
      vertexShader,
      fragmentShader,
      extensions
    );
    if (!nextResources) {
      return;
    }
    resources = nextResources;
    onInit?.(resources.gl, resources.program);
    resize(false);
    startLoop();
  };

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  registerRedraw?.(drawIfReduced);

  const detachObservers = attachSurfaceObservers({
    canvas,
    drawIfReduced,
    isInteractive: () => !prefersReduced && isInteractive(),
    mediaQuery,
    onMotionChange: () => {
      prefersReduced = mediaQuery?.matches ?? false;
      if (prefersReduced) {
        resetPointer();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        drawIfReduced();
      } else {
        startLoop();
      }
    },
    onResizeEvent: () => resize(true),
    onThemeChange,
    onVisibilityChange: (nextVisible) => {
      if (nextVisible === isVisible) {
        return;
      }
      isVisible = nextVisible;
      if (isVisible) {
        startLoop();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    pointer,
    position,
  });

  startLoop();

  return () => {
    registerRedraw?.(null);
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);
    detachObservers();
    if (resources) {
      resources.gl.deleteBuffer(resources.buffer);
      resources.gl.deleteShader(resources.vs);
      resources.gl.deleteShader(resources.fs);
      resources.gl.deleteProgram(resources.program);
      resources = null;
    }
  };
};
