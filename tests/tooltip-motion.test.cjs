/* eslint-disable global-require, require-await */
const assert = require("node:assert/strict");
const test = require("node:test");
const { createJiti } = require("jiti");

const installDom = async () => {
  const { Window } = await import("happy-dom");
  const dom = new Window({ url: "http://localhost" });
  for (const name of [
    "window",
    "document",
    "navigator",
    "HTMLElement",
    "HTMLButtonElement",
    "Element",
    "Node",
    "NodeFilter",
    "MutationObserver",
    "ResizeObserver",
    "Event",
    "CustomEvent",
    "getComputedStyle",
    "requestAnimationFrame",
    "cancelAnimationFrame",
    "SVGElement",
  ]) {
    Object.defineProperty(globalThis, name, {
      configurable: true,
      value: name === "window" ? dom : dom[name],
      writable: true,
    });
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
};

const openTooltipPose = async ({ reducedMotion }) => {
  const dom = await installDom();
  const React = require("react");
  const { createRoot } = require("react-dom/client");
  const load = createJiti(__filename, {
    alias: {
      "motion/react": require.resolve("./fixtures/motion-react-stub.cjs"),
    },
    fsCache: false,
    jsx: { runtime: "automatic" },
    moduleCache: false,
  });
  const stub = require("./fixtures/motion-react-stub.cjs").__motionStub;
  const tooltip = load("../registry/new-york/tooltip.tsx");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const el = React.createElement;
  stub.calls.length = 0;
  stub.reducedMotion = reducedMotion;
  try {
    await React.act(async () =>
      root.render(
        el(
          tooltip.Tooltip,
          { open: true, triggerId: "save" },
          el(tooltip.TooltipTrigger, { id: "save" }, "Save"),
          el(tooltip.TooltipContent, { side: "top" }, "Save changes")
        )
      )
    );
    return stub.calls.findLast((call) => "initial" in call);
  } finally {
    stub.reducedMotion = false;
    await React.act(async () => root.unmount());
    await dom.happyDOM.close();
  }
};

test("Tooltip enters from a 6px side offset with a soft blur", async () => {
  const call = await openTooltipPose({ reducedMotion: false });
  assert.deepEqual(call.initial, {
    filter: "blur(3px)",
    opacity: 0,
    scale: 1,
    x: 0,
    y: 6,
  });
  assert.deepEqual(call.animate, {
    filter: "blur(0px)",
    opacity: 1,
    scale: 1,
    x: 0,
    y: 0,
  });
});

test("Tooltip under reduced motion starts at its final pose without blur", async () => {
  const call = await openTooltipPose({ reducedMotion: true });
  assert.equal(call.initial.filter, "blur(0px)");
  assert.equal(call.initial.opacity, 1);
  assert.equal(call.transition.duration, 0);
});
