/* eslint-disable global-require -- Node tests load workspace modules through Jiti. */
const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const { createRequire } = require("node:module");
const { after, test } = require("node:test");
const { setTimeout: delay } = require("node:timers/promises");
const { runInNewContext } = require("node:vm");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { createJiti } = require("jiti");
const ts = require("typescript");

const { installDom } = require("./fixtures/happy-dom.cjs");

const requireDependency = createRequire(__filename);

const el = React.createElement;
const noop = () => {
  /* test stub */
};

const load = (path) =>
  createJiti(__filename, {
    alias: { "@": process.cwd() },
    fsCache: false,
    jsx: { runtime: "automatic" },
  })(path);

const ready = installDom();
after(async () => {
  const dom = await ready;
  await dom.happyDOM.close();
});

const approxEqual = (actual, expected, epsilon = 0.002) => {
  assert.equal(actual.length, expected.length);
  for (let i = 0; i < expected.length; i += 1) {
    assert.ok(
      Math.abs(actual[i] - expected[i]) <= epsilon,
      `channel ${i}: expected ${expected[i]}, got ${actual[i]}`
    );
  }
};

const createMockWebGL = ({ failCompile = false } = {}) => {
  const state = {
    compileChecks: 0,
    deletedBuffers: 0,
    deletedPrograms: 0,
    deletedShaders: 0,
    drawCalls: 0,
    extensionsRequested: [],
    uniform1f: new Map(),
    uniform2f: new Map(),
    uniform3f: new Map(),
  };
  let uniformCounter = 0;
  const uniformNames = new Map();

  const gl = {
    ARRAY_BUFFER: 1,
    COLOR_BUFFER_BIT: 2,
    COMPILE_STATUS: 3,
    FLOAT: 4,
    FRAGMENT_SHADER: 5,
    LINK_STATUS: 6,
    STATIC_DRAW: 7,
    TRIANGLES: 8,
    VERTEX_SHADER: 9,
    attachShader: noop,
    bindBuffer: noop,
    bufferData: noop,
    clear: noop,
    clearColor: noop,
    compileShader: noop,
    createBuffer() {
      return { kind: "buffer" };
    },
    createProgram() {
      return { kind: "program" };
    },
    createShader(type) {
      return { kind: "shader", type };
    },
    deleteBuffer() {
      state.deletedBuffers += 1;
    },
    deleteProgram() {
      state.deletedPrograms += 1;
    },
    deleteShader() {
      state.deletedShaders += 1;
    },
    drawArrays() {
      state.drawCalls += 1;
    },
    enableVertexAttribArray: noop,
    getAttribLocation() {
      return 0;
    },
    getExtension(name) {
      state.extensionsRequested.push(name);
      return {};
    },
    getProgramParameter(_program, pname) {
      return pname === gl.LINK_STATUS;
    },
    getShaderParameter(_shader, pname) {
      if (pname === gl.COMPILE_STATUS) {
        state.compileChecks += 1;
        return !failCompile;
      }
      return true;
    },
    getUniformLocation(_program, name) {
      uniformCounter += 1;
      const loc = { id: uniformCounter, name };
      uniformNames.set(loc, name);
      return loc;
    },
    linkProgram: noop,
    shaderSource: noop,
    uniform1f(loc, x) {
      const name = uniformNames.get(loc);
      if (name) {
        state.uniform1f.set(name, x);
      }
    },
    uniform2f(loc, x, y) {
      const name = uniformNames.get(loc);
      if (name) {
        state.uniform2f.set(name, [x, y]);
      }
    },
    uniform3f(loc, r, g, b) {
      const name = uniformNames.get(loc);
      if (name) {
        state.uniform3f.set(name, [r, g, b]);
      }
    },
    useProgram: noop,
    vertexAttribPointer: noop,
    viewport: noop,
  };

  return { gl, state };
};

const createFakeIntersectionObserver = (notifyOnObserve) => {
  const listeners = new Set();
  return class FakeIntersectionObserver {
    constructor(handler) {
      this.handler = handler;
      listeners.add(handler);
    }
    disconnect() {
      listeners.delete(this.handler);
    }
    observe() {
      if (notifyOnObserve) {
        this.handler([{ isIntersecting: true }]);
      }
    }
    static trigger(isIntersecting) {
      for (const handler of listeners) {
        handler([{ isIntersecting }]);
      }
    }
  };
};

const createControllableMediaQuery = (initialMatches) => {
  const changeListeners = new Set();
  const query = {
    addEventListener(type, fn) {
      if (type === "change") {
        changeListeners.add(fn);
      }
    },
    addListener(fn) {
      changeListeners.add(fn);
    },
    matches: initialMatches,
    removeEventListener(type, fn) {
      if (type === "change") {
        changeListeners.delete(fn);
      }
    },
    removeListener(fn) {
      changeListeners.delete(fn);
    },
    setMatches(nextMatches) {
      query.matches = nextMatches;
      for (const fn of changeListeners) {
        fn({ matches: nextMatches });
      }
    },
  };
  return query;
};

test("shader-surface omits use client, parses hex/rgb/CSS colors, and exposes MONOCHROME_SURFACES without secondary", async () => {
  await ready;
  const shaderSurfaceSource = readFileSync(
    "registry/new-york/shader-surface.ts",
    "utf-8"
  );
  assert.doesNotMatch(
    shaderSurfaceSource,
    /^\s*["']use client["']/,
    "shader-surface.ts must not declare use client so server docs can import MONOCHROME_SURFACES"
  );

  const { MONOCHROME_SURFACES, parseCssColorToRgb, getSurfaceContainerClass } =
    load("../registry/new-york/shader-surface.ts");

  assert.equal("secondary" in MONOCHROME_SURFACES.light, false);
  assert.equal("secondary" in MONOCHROME_SURFACES.dark, false);

  approxEqual(parseCssColorToRgb("#fff", [0, 0, 0]), [1, 1, 1]);
  approxEqual(parseCssColorToRgb("#abc", [0, 0, 0]), [
    170 / 255,
    187 / 255,
    204 / 255,
  ]);
  approxEqual(parseCssColorToRgb("#1b1c1f", [0, 0, 0]), [
    27 / 255,
    28 / 255,
    31 / 255,
  ]);
  approxEqual(parseCssColorToRgb("rgb(10, 20, 30)", [0, 0, 0]), [
    10 / 255,
    20 / 255,
    30 / 255,
  ]);
  approxEqual(parseCssColorToRgb("rgba(255, 128, 0, 0.5)", [0, 0, 0]), [
    1,
    128 / 255,
    0,
  ]);
  approxEqual(
    parseCssColorToRgb("not-a-color", [0.2, 0.3, 0.4]),
    [0.2, 0.3, 0.4]
  );

  const fakeCtx = {
    _fillStyle: "#000000",
    get fillStyle() {
      return this._fillStyle;
    },
    set fillStyle(value) {
      this._fillStyle = value === "oklch(0.5 0 0)" ? "#666666" : value;
    },
  };
  const fakeDoc = {
    createElement: () => ({
      getContext: () => fakeCtx,
    }),
  };
  approxEqual(parseCssColorToRgb("oklch(0.5 0 0)", [0, 0, 0], fakeDoc), [
    102 / 255,
    102 / 255,
    102 / 255,
  ]);

  assert.equal(
    getSurfaceContainerClass("auto"),
    "bg-background text-foreground"
  );
  assert.equal(
    getSurfaceContainerClass("light"),
    "bg-[#fbfbfc] text-[#1b1c1f]"
  );
  assert.equal(getSurfaceContainerClass("dark"), "bg-[#08090a] text-[#f7f8f8]");
});

test("resolveSurfaceColors resolves light, dark, auto CSS vars, and explicit overrides", async () => {
  await ready;
  const { resolveSurfaceColors } = load(
    "../registry/new-york/shader-surface.ts"
  );

  const host = document.createElement("div");
  document.body.append(host);
  try {
    const light = resolveSurfaceColors(host, "light");
    assert.equal("secondary" in light, false);
    approxEqual(light.background, [251 / 255, 251 / 255, 252 / 255]);
    approxEqual(light.foreground, [27 / 255, 28 / 255, 31 / 255]);

    const dark = resolveSurfaceColors(host, "dark");
    approxEqual(dark.background, [8 / 255, 9 / 255, 10 / 255]);
    approxEqual(dark.foreground, [247 / 255, 248 / 255, 248 / 255]);

    document.documentElement.classList.add("dark");
    const autoDarkFallback = resolveSurfaceColors(host, "auto");
    approxEqual(autoDarkFallback.background, [8 / 255, 9 / 255, 10 / 255]);

    host.style.setProperty("--background", "#121314");
    host.style.setProperty("--foreground", "#fefefe");
    const autoFromCssVars = resolveSurfaceColors(host, "auto", {
      mid: "#999999",
    });
    approxEqual(autoFromCssVars.background, [18 / 255, 19 / 255, 20 / 255]);
    approxEqual(autoFromCssVars.foreground, [254 / 255, 254 / 255, 254 / 255]);
    approxEqual(autoFromCssVars.mid, [153 / 255, 153 / 255, 153 / 255]);
  } finally {
    document.documentElement.classList.remove("dark");
    host.remove();
  }
});

test("mountShaderSurface handles WebGL fallback, reduced motion without scroll redraws, pointerStrength, maxDpr, context loss/restoration, and unmount cleanup", async () => {
  await ready;
  const { mountShaderSurface, FULLSCREEN_QUAD_VERTEX_SHADER } = load(
    "../registry/new-york/shader-surface.ts"
  );

  const canvas = document.createElement("canvas");
  document.body.append(canvas);

  const originalMatchMedia = window.matchMedia;
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancelRaf = globalThis.cancelAnimationFrame;
  const originalDprDescriptor = Object.getOwnPropertyDescriptor(
    window,
    "devicePixelRatio"
  );

  try {
    canvas.getContext = () => null;
    const noopCleanup = mountShaderSurface({
      canvas,
      fragmentShader: "void main() { gl_FragColor = vec4(1.0); }",
      onDraw: noop,
      vertexShader: FULLSCREEN_QUAD_VERTEX_SHADER,
    });
    noopCleanup();

    const firstContext = createMockWebGL();
    const restoredContext = createMockWebGL();
    let activeMock = firstContext;
    canvas.getContext = () => activeMock.gl;

    Object.defineProperty(window, "devicePixelRatio", {
      configurable: true,
      value: 2,
      writable: true,
    });

    const rafCallbacks = new Map();
    let nextRafId = 0;
    const canceledIds = [];
    globalThis.requestAnimationFrame = (frameHandler) => {
      nextRafId += 1;
      rafCallbacks.set(nextRafId, frameHandler);
      return nextRafId;
    };
    globalThis.cancelAnimationFrame = (id) => {
      canceledIds.push(id);
      rafCallbacks.delete(id);
    };
    const stepNextFrame = (timestamp = 16) => {
      const next = rafCallbacks.entries().next().value;
      assert.ok(next, "expected a scheduled animation frame");
      const [id, frameHandler] = next;
      rafCallbacks.delete(id);
      frameHandler(timestamp);
    };

    const mediaQuery = createControllableMediaQuery(true);
    window.matchMedia = () => mediaQuery;
    const IntersectionStub = createFakeIntersectionObserver(true);
    globalThis.IntersectionObserver = IntersectionStub;

    let initCalls = 0;
    let resizeCalls = 0;
    let drawInvocations = 0;
    let themeCallbacks = 0;
    let lastDrawContext = null;
    const cleanup = mountShaderSurface({
      canvas,
      extensions: ["OES_standard_derivatives"],
      fragmentShader: "void main() { gl_FragColor = vec4(1.0); }",
      maxDpr: 1,
      onDraw(context) {
        drawInvocations += 1;
        lastDrawContext = context;
      },
      onInit() {
        initCalls += 1;
      },
      onResize() {
        resizeCalls += 1;
      },
      onThemeChange() {
        themeCallbacks += 1;
      },
      pointerDamping: 0.25,
      vertexShader: FULLSCREEN_QUAD_VERTEX_SHADER,
    });

    try {
      assert.equal(initCalls, 1);
      assert.equal(resizeCalls, 1);
      assert.equal(lastDrawContext.dpr, 1, "maxDpr caps DPR at 1");
      assert.equal(
        drawInvocations,
        1,
        "reduced motion renders one static frame"
      );
      assert.equal(
        rafCallbacks.size,
        0,
        "reduced motion schedules no continuous RAF loop"
      );
      assert.deepEqual(firstContext.state.extensionsRequested, [
        "OES_standard_derivatives",
      ]);

      window.dispatchEvent(
        new window.PointerEvent("pointermove", { clientX: 400, clientY: 20 })
      );
      window.dispatchEvent(new window.Event("scroll"));
      assert.equal(
        drawInvocations,
        1,
        "scroll must not redraw static reduced-motion frame"
      );
      approxEqual(
        [lastDrawContext.pointerX, lastDrawContext.pointerY],
        [0.5, 0.5]
      );
      assert.equal(lastDrawContext.pointerStrength, 0);

      document.documentElement.classList.add("dark");
      await delay(25);
      assert.equal(themeCallbacks, 1, "theme mutation triggers redraw");
      assert.equal(drawInvocations, 2);

      mediaQuery.setMatches(false);
      assert.equal(
        rafCallbacks.size,
        1,
        "disabling reduced motion starts animation loop"
      );
      stepNextFrame(16);
      assert.equal(
        lastDrawContext.pointerStrength,
        0,
        "pointerStrength stays 0 until first pointermove"
      );

      window.dispatchEvent(
        new window.PointerEvent("pointermove", { clientX: 250, clientY: 50 })
      );
      stepNextFrame(32);
      assert.ok(
        lastDrawContext.pointerStrength > 0 &&
          lastDrawContext.pointerStrength <= 1,
        "pointerStrength eases toward 1 after pointermove"
      );

      IntersectionStub.trigger(false);
      assert.equal(canceledIds.length, 1, "leaving viewport pauses active RAF");
      IntersectionStub.trigger(true);
      assert.equal(
        rafCallbacks.size,
        1,
        "re-entering viewport restarts active RAF"
      );

      const lostEvent = new window.Event("webglcontextlost", {
        cancelable: true,
      });
      canvas.dispatchEvent(lostEvent);
      assert.equal(
        lostEvent.defaultPrevented,
        true,
        "webglcontextlost must call preventDefault() so restoration can occur"
      );
      assert.equal(
        canceledIds.length,
        2,
        "webglcontextlost cancels active RAF"
      );

      activeMock = restoredContext;
      canvas.dispatchEvent(new window.Event("webglcontextrestored"));
      assert.equal(initCalls, 2, "webglcontextrestored re-initializes program");
      assert.equal(resizeCalls, 2, "webglcontextrestored re-applies resize");
      assert.equal(
        rafCallbacks.size,
        1,
        "webglcontextrestored resumes animation loop"
      );

      mediaQuery.setMatches(true);
      assert.equal(
        canceledIds.length,
        3,
        "re-enabling reduced motion cancels active RAF"
      );
      assert.equal(lastDrawContext.pointerStrength, 0);
      approxEqual(
        [lastDrawContext.pointerX, lastDrawContext.pointerY],
        [0.5, 0.5]
      );
    } finally {
      cleanup();
    }
    assert.equal(firstContext.state.deletedPrograms, 0);
    assert.equal(restoredContext.state.deletedBuffers, 1);
    assert.equal(restoredContext.state.deletedShaders, 2);
    assert.equal(restoredContext.state.deletedPrograms, 1);
  } finally {
    document.documentElement.classList.remove("dark");
    canvas.remove();
    window.matchMedia = originalMatchMedia;
    globalThis.IntersectionObserver = originalIntersectionObserver;
    globalThis.requestAnimationFrame = originalRaf;
    globalThis.cancelAnimationFrame = originalCancelRaf;
    if (originalDprDescriptor) {
      Object.defineProperty(window, "devicePixelRatio", originalDprDescriptor);
    }
  }
});

test("SimplexTopo, FluidMesh, and DotMatrix render accessible monochrome surfaces, forward refs/props, and drive WebGL uniforms", async () => {
  await ready;
  const { SimplexTopo } = load("../registry/new-york/simplex-topo.tsx");
  const { FluidMesh } = load("../registry/new-york/fluid-mesh.tsx");
  const { DotMatrix } = load("../registry/new-york/dot-matrix.tsx");

  const topoHtml = renderToStaticMarkup(
    el(
      SimplexTopo,
      { className: "min-h-64", "data-testid": "topo", position: "fixed" },
      el("h2", null, "Contours")
    )
  );
  assert.match(topoHtml, /data-slot="simplex-topo"/);
  assert.match(topoHtml, /data-surface="auto"/);
  assert.match(topoHtml, /data-testid="topo"/);
  assert.match(topoHtml, /<canvas[^>]*aria-hidden="true"/);
  assert.match(topoHtml, /<canvas[^>]*pointer-events-none[^>]*fixed inset-0/);
  assert.match(topoHtml, /relative z-10[^>]*><h2>Contours<\/h2>/);

  const fluidHtml = renderToStaticMarkup(
    el(FluidMesh, { surface: "dark" }, "Aurora")
  );
  assert.match(fluidHtml, /data-slot="fluid-mesh"/);
  assert.match(fluidHtml, /data-surface="dark"/);
  assert.match(fluidHtml, /bg-\[#08090a\]/);

  const dotHtml = renderToStaticMarkup(
    el(DotMatrix, { surface: "light" }, "Pulse")
  );
  assert.match(dotHtml, /data-slot="dot-matrix"/);
  assert.match(dotHtml, /data-surface="light"/);
  assert.match(dotHtml, /bg-\[#fbfbfc\]/);

  const { createRoot } = require("react-dom/client");
  const originalGetContext = window.HTMLCanvasElement.prototype.getContext;
  const originalGetBoundingClientRect =
    window.HTMLCanvasElement.prototype.getBoundingClientRect;
  const originalMatchMedia = window.matchMedia;
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalRaf = globalThis.requestAnimationFrame;
  const originalCancelRaf = globalThis.cancelAnimationFrame;
  const originalDprDescriptor = Object.getOwnPropertyDescriptor(
    window,
    "devicePixelRatio"
  );

  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);

  try {
    let rectCalls = 0;
    window.HTMLCanvasElement.prototype.getBoundingClientRect =
      function getBoundingClientRect() {
        rectCalls += 1;
        return {
          bottom: 400,
          height: 400,
          left: 0,
          right: 800,
          top: 0,
          width: 800,
        };
      };

    let nextRafId = 10;
    const rafCallbacks = new Map();
    const canceled = [];
    globalThis.requestAnimationFrame = (frameHandler) => {
      nextRafId += 1;
      rafCallbacks.set(nextRafId, frameHandler);
      return nextRafId;
    };
    globalThis.cancelAnimationFrame = (id) => {
      canceled.push(id);
      rafCallbacks.delete(id);
    };
    const stepNextFrame = (timestamp = 16) => {
      const next = rafCallbacks.entries().next().value;
      assert.ok(next, "expected a scheduled animation frame");
      const [id, frameHandler] = next;
      rafCallbacks.delete(id);
      frameHandler(timestamp);
    };
    const mediaQuery = createControllableMediaQuery(false);
    window.matchMedia = () => mediaQuery;
    globalThis.IntersectionObserver = createFakeIntersectionObserver(false);

    const { gl: topoGl, state: topoState } = createMockWebGL();
    window.HTMLCanvasElement.prototype.getContext = () => topoGl;

    const rootRef = React.createRef();
    try {
      await React.act(() => {
        root.render(
          el(
            SimplexTopo,
            {
              lineColor: "#000000",
              lines: 9,
              opacity: 0.4,
              ref: rootRef,
              scale: 1.5,
            },
            "Topo"
          )
        );
      });
      assert.ok(
        rootRef.current instanceof window.HTMLDivElement,
        "SimplexTopo forwards ref to outer div"
      );
      window.dispatchEvent(
        new window.PointerEvent("pointermove", { clientX: 800, clientY: 100 })
      );
      stepNextFrame(16);
      const rectCallsAfterFirstDraw = rectCalls;
      stepNextFrame(32);
      stepNextFrame(48);
      assert.equal(
        rectCalls,
        rectCallsAfterFirstDraw,
        "SimplexTopo caches bounding rect across frames"
      );

      window.dispatchEvent(new window.Event("scroll"));
      stepNextFrame(64);
      assert.equal(
        rectCalls,
        rectCallsAfterFirstDraw + 1,
        "SimplexTopo invalidates cached rect on scroll"
      );

      window.dispatchEvent(new window.Event("resize"));
      stepNextFrame(80);
      assert.ok(
        rectCalls > rectCallsAfterFirstDraw + 1,
        "SimplexTopo invalidates cached rect on resize"
      );

      assert.equal(topoState.uniform1f.get("u_lines"), 9);
      assert.equal(topoState.uniform1f.get("u_scale"), 1.5);
      assert.equal(topoState.uniform1f.get("u_opacity"), 0.4);
      assert.equal(topoState.uniform1f.get("u_interactive"), 1);
      assert.ok(topoState.uniform1f.get("u_viewportHeight") > 0);
      assert.deepEqual(
        topoState.uniform2f.get("u_canvasOffset") !== undefined,
        true
      );
      approxEqual(topoState.uniform3f.get("u_lineColor"), [0, 0, 0]);

      mediaQuery.setMatches(true);
      assert.equal(
        topoState.uniform1f.get("u_interactive"),
        0,
        "reduced motion forces u_interactive to 0"
      );
      approxEqual(topoState.uniform2f.get("u_pointer"), [0.5, 0.5]);
      const drawsBeforeScroll = topoState.drawCalls;
      window.dispatchEvent(new window.Event("scroll"));
      assert.equal(
        topoState.drawCalls,
        drawsBeforeScroll,
        "SimplexTopo does not redraw on scroll in reduced motion"
      );
      mediaQuery.setMatches(false);

      await React.act(() => {
        root.render(
          el(
            SimplexTopo,
            {
              interactive: false,
              lineColor: "#000000",
              lines: 9,
              opacity: 0.4,
              scale: 1.5,
            },
            "Topo"
          )
        );
      });
      stepNextFrame(96);
      assert.equal(topoState.uniform1f.get("u_interactive"), 0);
    } finally {
      await React.act(() => root.unmount());
    }
    assert.ok(canceled.length >= 1, "active RAF canceled on unmount");
    assert.equal(topoState.deletedPrograms, 1);

    Object.defineProperty(window, "devicePixelRatio", {
      configurable: true,
      value: 2,
      writable: true,
    });
    const { gl: fluidGl, state: fluidState } = createMockWebGL();
    window.HTMLCanvasElement.prototype.getContext = () => fluidGl;
    const fluidRoot = createRoot(host);
    try {
      await React.act(() => {
        fluidRoot.render(
          el(FluidMesh, { intensity: 0.6, scale: 1.8, surface: "auto" }, "Mesh")
        );
      });
      stepNextFrame(112);
      assert.deepEqual(
        fluidState.uniform2f.get("u_resolution"),
        [800, 400],
        "FluidMesh caps DPR at 1x to bound fragment shader work"
      );
      assert.equal(fluidState.uniform1f.get("u_intensity"), 0.6);
      assert.equal(fluidState.uniform1f.get("u_scale"), 1.8);
      approxEqual(fluidState.uniform3f.get("u_baseColor"), [
        251 / 255,
        251 / 255,
        252 / 255,
      ]);
      document.documentElement.classList.add("dark");
      await delay(25);
      stepNextFrame(128);
      approxEqual(fluidState.uniform3f.get("u_baseColor"), [
        8 / 255,
        9 / 255,
        10 / 255,
      ]);
    } finally {
      await React.act(() => fluidRoot.unmount());
    }

    const { gl: dotGl, state: dotState } = createMockWebGL();
    window.HTMLCanvasElement.prototype.getContext = () => dotGl;
    const dotSignalRoot = createRoot(host);
    try {
      await React.act(() => {
        dotSignalRoot.render(
          el(
            DotMatrix,
            { dotScale: 0.5, spacing: 32, surface: "light" },
            "Dots"
          )
        );
      });
      stepNextFrame(144);
      assert.equal(
        dotState.uniform1f.get("u_interactive"),
        0,
        "DotMatrix keeps cursor pulse hidden before first pointermove"
      );
      window.dispatchEvent(
        new window.PointerEvent("pointermove", { clientX: 300, clientY: 160 })
      );
      stepNextFrame(160);
      assert.ok(
        dotState.uniform1f.get("u_interactive") > 0,
        "DotMatrix eases cursor pulse strength after pointermove"
      );
      assert.equal(dotState.uniform1f.get("u_spacing"), 32);
      assert.equal(dotState.uniform1f.get("u_dotScale"), 0.5);
      assert.ok(dotState.uniform1f.get("u_dpr") >= 1);
      assert.equal(dotState.uniform2f.get("u_resolution")?.length, 2);
      approxEqual(dotState.uniform3f.get("u_pulseDot"), [
        27 / 255,
        28 / 255,
        31 / 255,
      ]);
    } finally {
      await React.act(() => dotSignalRoot.unmount());
    }

    window.HTMLCanvasElement.prototype.getContext = () => null;
    const dotRoot = createRoot(host);
    try {
      await React.act(() => {
        dotRoot.render(el(DotMatrix, { spacing: 32 }, "Fallback"));
      });
      assert.ok(
        host.querySelector('[data-slot="dot-matrix"]')?.textContent ===
          "Fallback"
      );
    } finally {
      await React.act(() => dotRoot.unmount());
    }
  } finally {
    document.documentElement.classList.remove("dark");
    host.remove();
    window.HTMLCanvasElement.prototype.getContext = originalGetContext;
    window.HTMLCanvasElement.prototype.getBoundingClientRect =
      originalGetBoundingClientRect;
    window.matchMedia = originalMatchMedia;
    globalThis.IntersectionObserver = originalIntersectionObserver;
    globalThis.requestAnimationFrame = originalRaf;
    globalThis.cancelAnimationFrame = originalCancelRaf;
    if (originalDprDescriptor) {
      Object.defineProperty(window, "devicePixelRatio", originalDprDescriptor);
    }
  }
});

test("playgrounds keep code/preview parity, transpile cleanly, reset defaults, and omit demo controls from Props", async () => {
  await ready;
  const simplexPg = load("../lib/simplex-topo-playground.ts");
  const fluidPg = load("../lib/fluid-mesh-playground.ts");
  const dotPg = load("../lib/dot-matrix-playground.ts");
  const { componentDocDefinitions } = load("../lib/component-docs.ts");
  const { SimplexTopo } = load("../registry/new-york/simplex-topo.tsx");
  const { FluidMesh } = load("../registry/new-york/fluid-mesh.tsx");
  const { DotMatrix } = load("../registry/new-york/dot-matrix.tsx");
  const { SimplexTopoPlayground, SimplexTopoPreview } = load(
    "../components/simplex-topo-playground.tsx"
  );
  const { FluidMeshPlayground, FluidMeshPreview } = load(
    "../components/fluid-mesh-playground.tsx"
  );
  const { DotMatrixPlayground, DotMatrixPreview } = load(
    "../components/dot-matrix-playground.tsx"
  );

  const forbiddenColors = /#d2ff00|#b2c73a|#818cf8|#4f46e5|#282c20|#0f172a/i;

  for (const name of ["simplex-topo", "fluid-mesh", "dot-matrix"]) {
    assert.equal(
      "heading" in componentDocDefinitions[name].props,
      false,
      `${name} doc Props table omits playground-only heading control`
    );
  }

  const compileAndRender = (code, importPath, component) => {
    const compiled = ts.transpileModule(code, {
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.CommonJS,
      },
      reportDiagnostics: true,
    });
    assert.equal(compiled.diagnostics.length, 0);
    const compiledModule = { exports: {} };
    runInNewContext(compiled.outputText, {
      exports: compiledModule.exports,
      module: compiledModule,
      require: (id) => (id === importPath ? component : requireDependency(id)),
    });
    return renderToStaticMarkup(el(compiledModule.exports.Demo));
  };

  const simplexCustom = {
    ...simplexPg.getSimplexTopoDefaults(),
    heading: 'Monochrome "Contour" <Layer>',
    interactive: false,
    lineColor: "#e4e4e7",
    lineWidth: 2,
    lines: 10,
    opacity: 0.45,
    scale: 1.6,
    speed: 0.12,
    surface: "dark",
  };
  const simplexProps = simplexPg.getSimplexTopoPreviewProps(simplexCustom);
  assert.equal(simplexProps.surface, "dark");
  assert.equal(simplexProps.lines, 10);
  assert.equal(simplexProps.interactive, false);
  assert.equal(simplexProps.lineColor, "#e4e4e7");
  assert.equal(
    simplexPg.getSimplexTopoPreviewProps(simplexPg.getSimplexTopoDefaults())
      .lineColor,
    undefined,
    "default auto color leaves CSS token resolution active"
  );
  const simplexCode = simplexPg.getSimplexTopoCode(simplexCustom);
  assert.match(simplexCode, /surface="dark"/);
  assert.match(simplexCode, /lineColor="#e4e4e7"/);
  assert.match(simplexCode, /lines=\{10\}/);
  assert.match(simplexCode, /scale=\{1\.6\}/);
  assert.match(simplexCode, /speed=\{0\.12\}/);
  assert.match(simplexCode, /lineWidth=\{2\}/);
  assert.match(simplexCode, /opacity=\{0\.45\}/);
  assert.match(simplexCode, /interactive=\{false\}/);
  assert.match(simplexCode, /"Monochrome \\"Contour\\" <Layer>"/);
  const simplexDefaultCode = simplexPg.getSimplexTopoCode(
    simplexPg.getSimplexTopoDefaults()
  );
  assert.doesNotMatch(simplexDefaultCode, /surface=/);
  assert.doesNotMatch(simplexDefaultCode, /interactive=/);
  assert.doesNotMatch(simplexDefaultCode, /lineColor=/);
  const simplexPreviewHtml = renderToStaticMarkup(
    el(SimplexTopoPreview, { values: simplexCustom })
  );
  assert.match(simplexPreviewHtml, /data-surface="dark"/);
  assert.doesNotMatch(simplexPreviewHtml, /fixed inset-0/);
  assert.doesNotMatch(simplexPreviewHtml, forbiddenColors);
  const simplexCompiledHtml = compileAndRender(
    simplexCode,
    "@/components/ui/simplex-topo",
    { SimplexTopo }
  );
  assert.match(simplexCompiledHtml, /data-surface="dark"/);
  assert.match(simplexCompiledHtml, /w-full rounded-xl border border-border/);
  assert.match(simplexCompiledHtml, /text-balance/);

  const fluidCustom = {
    ...fluidPg.getFluidMeshDefaults(),
    heading: "Silk Mesh",
    intensity: 0.9,
    interactive: false,
    scale: 1.8,
    speed: 0.14,
    surface: "light",
  };
  const fluidProps = fluidPg.getFluidMeshPreviewProps(fluidCustom);
  assert.equal(fluidProps.surface, "light");
  assert.equal(fluidProps.intensity, 0.9);
  const fluidCode = fluidPg.getFluidMeshCode(fluidCustom);
  assert.match(fluidCode, /surface="light"/);
  assert.match(fluidCode, /intensity=\{0\.9\}/);
  assert.match(fluidCode, /scale=\{1\.8\}/);
  assert.match(fluidCode, /speed=\{0\.14\}/);
  assert.match(fluidCode, /interactive=\{false\}/);
  const fluidPreviewHtml = renderToStaticMarkup(
    el(FluidMeshPreview, { values: fluidCustom })
  );
  assert.match(fluidPreviewHtml, /data-surface="light"/);
  assert.doesNotMatch(fluidPreviewHtml, forbiddenColors);
  assert.match(
    compileAndRender(fluidCode, "@/components/ui/fluid-mesh", { FluidMesh }),
    /data-surface="light"/
  );

  const dotCustom = {
    ...dotPg.getDotMatrixDefaults(),
    dotScale: 0.45,
    heading: "Pulse Matrix",
    interactive: false,
    spacing: 34,
    speed: 0.6,
    surface: "dark",
  };
  const dotProps = dotPg.getDotMatrixPreviewProps(dotCustom);
  assert.equal(dotProps.spacing, 34);
  assert.equal(dotProps.dotScale, 0.45);
  const dotCode = dotPg.getDotMatrixCode(dotCustom);
  assert.match(dotCode, /surface="dark"/);
  assert.match(dotCode, /spacing=\{34\}/);
  assert.match(dotCode, /dotScale=\{0\.45\}/);
  assert.match(dotCode, /speed=\{0\.6\}/);
  assert.match(dotCode, /interactive=\{false\}/);
  const dotPreviewHtml = renderToStaticMarkup(
    el(DotMatrixPreview, { values: dotCustom })
  );
  assert.match(dotPreviewHtml, /data-surface="dark"/);
  assert.doesNotMatch(dotPreviewHtml, forbiddenColors);
  assert.match(
    compileAndRender(dotCode, "@/components/ui/dot-matrix", { DotMatrix }),
    /data-surface="dark"/
  );

  const { MONOCHROME_SURFACES } = load(
    "../registry/new-york/shader-surface.ts"
  );
  assert.deepEqual(
    fluidPg.fluidMeshProps.baseColor.control.fallbackHex,
    {
      dark: MONOCHROME_SURFACES.dark.background,
      light: MONOCHROME_SURFACES.light.background,
    },
    "FluidMesh Base color swatch fallback derives light and dark hex from MONOCHROME_SURFACES"
  );
  assert.ok(
    renderToStaticMarkup(el(FluidMeshPlayground)).includes(
      `value="${MONOCHROME_SURFACES.light.background}"`
    ),
    "FluidMeshPlayground SSR renders hydration-safe light monochrome fallback hex"
  );

  const { ComponentPlayground } = load(
    "../components/component-playground.tsx"
  );
  const { createRoot } = require("react-dom/client");
  const { ThemeProvider } = require("next-themes");
  const originalGetContext = window.HTMLCanvasElement.prototype.getContext;
  const originalMatchMedia = window.matchMedia;
  window.HTMLCanvasElement.prototype.getContext = () => null;
  window.matchMedia = () => createControllableMediaQuery(false);
  const host = document.createElement("div");
  document.body.append(host);
  try {
    const darkSiteRoot = createRoot(host);
    try {
      await React.act(() => {
        darkSiteRoot.render(
          el(
            ThemeProvider,
            { attribute: "class", defaultTheme: "dark" },
            el(FluidMeshPlayground)
          )
        );
      });
      const darkBaseInput = host.querySelector('input[type="color"]');
      assert.equal(
        darkBaseInput?.value,
        MONOCHROME_SURFACES.dark.background,
        "auto color swatch follows resolved dark site theme after mount"
      );

      await React.act(() => {
        darkSiteRoot.render(
          el(
            ThemeProvider,
            { attribute: "class", defaultTheme: "dark" },
            el(ComponentPlayground, {
              definitions: fluidPg.fluidMeshPlaygroundDefinitions,
              getCode: fluidPg.getFluidMeshCode,
              initialValues: {
                ...fluidPg.getFluidMeshDefaults(),
                surface: "light",
              },
              renderPreview: (values) => el(FluidMeshPreview, { values }),
              title: "FluidMesh",
            })
          )
        );
      });
      const lockedLightInput = host.querySelector('input[type="color"]');
      assert.equal(
        lockedLightInput?.value,
        MONOCHROME_SURFACES.light.background,
        "locked surface overrides dark site theme on color swatch"
      );
    } finally {
      await React.act(() => darkSiteRoot.unmount());
      document.documentElement.classList.remove("dark");
      window.localStorage?.clear?.();
    }

    for (const [PlaygroundComponent, defaultHeadline, expectedLightSwatch] of [
      [
        SimplexTopoPlayground,
        "Simplex Contours",
        MONOCHROME_SURFACES.light.mid,
      ],
      [
        FluidMeshPlayground,
        "Fluid Mesh Aurora",
        MONOCHROME_SURFACES.light.background,
      ],
      [
        DotMatrixPlayground,
        "Dot Matrix Pulse",
        MONOCHROME_SURFACES.light.border,
      ],
    ]) {
      const playgroundRoot = createRoot(host);
      try {
        await React.act(() => {
          playgroundRoot.render(el(PlaygroundComponent));
        });
        const previewSlot = host.querySelector(
          '[data-slot="playground-preview"]'
        );
        assert.ok(previewSlot, "renders live preview slot");
        assert.match(
          previewSlot.className,
          /\bp-0\b/,
          "background playgrounds render full-bleed inside Live preview"
        );
        const colorInput = host.querySelector('input[type="color"]');
        assert.ok(colorInput, "renders interactive color control");
        assert.equal(
          colorInput.value,
          expectedLightSwatch,
          "auto color swatch uses light MONOCHROME_SURFACES fallback in light mode"
        );
        const colorLabel = host.querySelector(
          `label[for="${colorInput.getAttribute("id")}"]`
        )?.textContent;
        assert.equal(
          host.querySelector(
            `button[aria-label="Reset ${colorLabel} to auto"]`
          ),
          null,
          "individual auto button is hidden while color is already auto"
        );

        await React.act(() => {
          const setter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            "value"
          )?.set;
          setter?.call(colorInput, "#d4d4d8");
          colorInput.dispatchEvent(
            new window.Event("input", { bubbles: true })
          );
        });
        assert.match(host.querySelector("pre")?.textContent ?? "", /#d4d4d8/);

        const headlineLabel = [...host.querySelectorAll("label")].find(
          (label) => label.textContent === "Headline"
        );
        assert.ok(headlineLabel, "playground renders Headline label");
        const headlineId = headlineLabel.getAttribute("for") ?? "";
        const textInput = host.querySelector(`[id="${headlineId}"]`);
        assert.ok(textInput, "playground renders headline text control");
        await React.act(() => {
          const setter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            "value"
          )?.set;
          setter?.call(textInput, "Updated Banner");
          textInput.dispatchEvent(new window.Event("input", { bubbles: true }));
        });
        assert.match(host.textContent ?? "", /Updated Banner/);

        const autoResetButton = host.querySelector(
          `button[aria-label="Reset ${colorLabel} to auto"]`
        );
        assert.ok(
          autoResetButton,
          "individual auto button appears once custom color is picked"
        );
        await React.act(() => {
          autoResetButton.click();
        });
        assert.doesNotMatch(
          host.querySelector("pre")?.textContent ?? "",
          /#d4d4d8/,
          "individual auto button restores color to auto"
        );
        assert.equal(
          textInput.value,
          "Updated Banner",
          "individual auto button leaves other controls unchanged"
        );

        await React.act(() => {
          const setter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            "value"
          )?.set;
          setter?.call(colorInput, "#d4d4d8");
          colorInput.dispatchEvent(
            new window.Event("input", { bubbles: true })
          );
        });

        const resetButton = [...host.querySelectorAll("button")].find(
          (btn) =>
            btn.textContent?.includes("Reset") &&
            !btn.getAttribute("aria-label")?.includes("to auto")
        );
        assert.ok(resetButton, "playground renders Reset button");
        await React.act(() => {
          resetButton.click();
        });
        assert.equal(textInput.value, defaultHeadline);
        assert.doesNotMatch(
          host.querySelector("pre")?.textContent ?? "",
          /#d4d4d8/
        );
        assert.doesNotMatch(
          host.querySelector("h2")?.textContent ?? "",
          /Updated Banner/
        );
      } finally {
        await React.act(() => playgroundRoot.unmount());
      }
    }
  } finally {
    window.HTMLCanvasElement.prototype.getContext = originalGetContext;
    window.matchMedia = originalMatchMedia;
    host.remove();
  }
});

test("motion background docs, examples, and portable stories compose cleanly", async () => {
  const { buildComponentDocSections, componentFrontmatterSchema } = load(
    "../lib/component-docs.ts"
  );
  const { remarkComponentDocs } = load("../lib/remark-component-docs.ts");
  const { EXCLUDED_SECTIONS, formatTitleFromSlug, isComponentsFolder } =
    load("../lib/docs.ts");
  const { findNeighbour } = require("fumadocs-core/page-tree");

  const parseFrontmatter = (filePath) => {
    const raw = readFileSync(filePath, "utf-8");
    const block = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
    const data = {};
    for (const line of block.split(/\r?\n/)) {
      const idx = line.indexOf(":");
      if (idx > 0 && !line.startsWith(" ")) {
        const key = line.slice(0, idx).trim();
        const value = line.slice(idx + 1).trim();
        if (value) {
          data[key] = value.replaceAll(/^["']|["']$/g, "");
        }
      }
    }
    return data;
  };

  const docsMeta = JSON.parse(readFileSync("content/docs/meta.json", "utf-8"));
  assert.deepEqual(docsMeta.pages, ["(root)", "backgrounds", "components"]);

  const backgroundsMeta = JSON.parse(
    readFileSync("content/docs/backgrounds/meta.json", "utf-8")
  );
  assert.equal(backgroundsMeta.title, "Backgrounds");
  assert.deepEqual(backgroundsMeta.pages, [
    "simplex-topo",
    "fluid-mesh",
    "dot-matrix",
  ]);

  const componentsMeta = JSON.parse(
    readFileSync("content/docs/components/meta.json", "utf-8")
  );
  for (const slug of ["simplex-topo", "fluid-mesh", "dot-matrix"]) {
    assert.equal(
      componentsMeta.pages.includes(slug),
      false,
      `Components sidebar omits moved background page ${slug}`
    );
    assert.equal(
      existsSync(`content/docs/components/${slug}.mdx`),
      false,
      `old components/${slug}.mdx removed`
    );
  }

  const readTitle = (filePath) => parseFrontmatter(filePath).title;
  const pageTree = {
    children: [
      {
        $id: "(root)",
        children: [
          {
            name: readTitle("content/docs/(root)/index.mdx"),
            type: "page",
            url: "/docs",
          },
          {
            name: readTitle("content/docs/(root)/installation.mdx"),
            type: "page",
            url: "/docs/installation",
          },
        ],
        name: "Get Started",
        type: "folder",
      },
      {
        $id: "backgrounds",
        children: backgroundsMeta.pages.map((slug) => ({
          name: readTitle(`content/docs/backgrounds/${slug}.mdx`),
          type: "page",
          url: `/docs/backgrounds/${slug}`,
        })),
        name: backgroundsMeta.title,
        type: "folder",
      },
      {
        $id: "components",
        children: componentsMeta.pages.map((slug) => ({
          name: readTitle(`content/docs/components/${slug}.mdx`),
          type: "page",
          url:
            slug === "index" ? "/docs/components" : `/docs/components/${slug}`,
        })),
        name: componentsMeta.title,
        type: "folder",
      },
    ],
    name: "Docs",
  };

  const sidebarFolders = pageTree.children
    .filter(
      (child) => child.type === "folder" && !EXCLUDED_SECTIONS.has(child.$id)
    )
    .map((folder) => folder.name);
  assert.deepEqual(sidebarFolders, ["Backgrounds", "Components"]);
  assert.equal(formatTitleFromSlug("backgrounds"), "Backgrounds");
  assert.equal(isComponentsFolder(pageTree.children[1]), false);
  assert.equal(isComponentsFolder(pageTree.children[2]), true);

  assert.deepEqual(
    pageTree.children[1].children.map((page) => [page.name, page.url]),
    [
      ["SimplexTopo", "/docs/backgrounds/simplex-topo"],
      ["FluidMesh", "/docs/backgrounds/fluid-mesh"],
      ["DotMatrix", "/docs/backgrounds/dot-matrix"],
    ]
  );

  assert.equal(
    findNeighbour(pageTree, "/docs/installation").next?.url,
    "/docs/backgrounds/simplex-topo"
  );
  assert.equal(
    findNeighbour(pageTree, "/docs/backgrounds/simplex-topo").next?.url,
    "/docs/backgrounds/fluid-mesh"
  );
  assert.equal(
    findNeighbour(pageTree, "/docs/backgrounds/fluid-mesh").next?.url,
    "/docs/backgrounds/dot-matrix"
  );
  assert.equal(
    findNeighbour(pageTree, "/docs/backgrounds/dot-matrix").next?.url,
    "/docs/components"
  );
  assert.equal(
    findNeighbour(pageTree, "/docs/components").previous?.url,
    "/docs/backgrounds/dot-matrix"
  );

  const componentsIndexMdx = readFileSync(
    "content/docs/components/index.mdx",
    "utf-8"
  );
  assert.ok(
    componentsIndexMdx.includes("## Backgrounds") &&
      componentsIndexMdx.includes(
        '<ComponentsList folderName="Backgrounds" />'
      ),
    "components index lists Backgrounds section via ComponentsList"
  );

  for (const [name, expectedTitle] of [
    ["simplex-topo", "SimplexTopo"],
    ["fluid-mesh", "FluidMesh"],
    ["dot-matrix", "DotMatrix"],
  ]) {
    assert.equal(
      componentFrontmatterSchema.safeParse({ component: name }).success,
      true,
      `${name} frontmatter valid`
    );
    const parsedFrontmatter = parseFrontmatter(
      `content/docs/backgrounds/${name}.mdx`
    );
    assert.equal(parsedFrontmatter.title, expectedTitle);
    assert.ok(parsedFrontmatter.description.length > 10);

    const sections = buildComponentDocSections(
      { component: name },
      "export const Demo = () => null;"
    );
    const serialized = JSON.stringify(sections);
    assert.ok(
      serialized.includes("shader-surface.json"),
      `${name} discloses shader-surface`
    );
    assert.ok(
      serialized.includes("Copying the Source block alone is insufficient"),
      `${name} discloses multi-file install`
    );

    const tree = { children: [], type: "root" };
    await remarkComponentDocs()(tree, {
      data: { frontmatter: { component: name } },
    });
    const sourceNode = tree.children.find((node) =>
      node.attributes?.some(
        (attribute) =>
          attribute.name === "section" && attribute.value === "source"
      )
    );
    assert.ok(sourceNode, `${name} includes Source section`);

    const mdx = readFileSync(`content/docs/backgrounds/${name}.mdx`, "utf-8");
    const h2Headings = [...mdx.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
    assert.deepEqual(
      h2Headings,
      [
        "Usage",
        "Examples",
        "Storybook Stories (Optional)",
        "Behavior & Accessibility",
        "Origin",
      ],
      `${name} MDX uses standard section names and order`
    );
    assert.equal(mdx.includes("## Installation Process"), false);
    assert.equal(mdx.includes("## Notes"), false);
    assert.equal(mdx.includes("lando-bg-platform"), false);
    assert.ok(
      mdx.includes(`${name}.json`) && mdx.includes(`${name}-stories.json`),
      `${name} docs include component and stories install commands`
    );
    assert.ok(
      mdx.includes(".storybook/main.ts") &&
        mdx.includes(".storybook/preview.ts"),
      `${name} docs document Storybook discovery and stylesheet setup`
    );
    assert.ok(
      mdx.includes("prefers-reduced-motion") &&
        mdx.includes("IntersectionObserver") &&
        mdx.includes("requestAnimationFrame") &&
        mdx.includes("webglcontextlost") &&
        mdx.includes("pointer-events: none"),
      `${name} docs cover reduced motion, IntersectionObserver, RAF cleanup, context loss, and pointer-events: none`
    );
  }

  const { SimplexTopoDemo } = load("../examples/simplex-topo-demo.tsx");
  const { FluidMeshDemo } = load("../examples/fluid-mesh-demo.tsx");
  const { DotMatrixDemo } = load("../examples/dot-matrix-demo.tsx");
  assert.match(
    renderToStaticMarkup(el(SimplexTopoDemo)),
    /data-slot="simplex-topo"/
  );
  assert.match(
    renderToStaticMarkup(el(FluidMeshDemo)),
    /data-slot="fluid-mesh"/
  );
  assert.match(
    renderToStaticMarkup(el(DotMatrixDemo)),
    /data-slot="dot-matrix"/
  );

  const { composeStories } = await import("@storybook/react");
  for (const name of ["simplex-topo", "fluid-mesh", "dot-matrix"]) {
    const storyModule = load(`../registry/new-york/${name}.stories.tsx`);
    assert.match(storyModule.default.title, /^Vandor UI\//);
    assert.equal(
      storyModule.MonochromeSurfaces.parameters?.controls?.disable,
      true,
      `${name}: MonochromeSurfaces disables non-functional controls`
    );
    const stories = composeStories(storyModule);
    assert.ok(stories.Playground, `${name}: Playground story exists`);
    for (const [scenario, Story] of Object.entries(stories)) {
      const html = renderToStaticMarkup(Story());
      assert.match(
        html,
        new RegExp(`data-slot="${name}"`),
        `${name}/${scenario} renders component`
      );
    }
    const customHtml = renderToStaticMarkup(
      stories.Playground({
        className: "custom-layer",
        interactive: false,
        surface: "dark",
      })
    );
    assert.match(customHtml, /data-surface="dark"/);
    assert.match(customHtml, /custom-layer/);
  }
});
