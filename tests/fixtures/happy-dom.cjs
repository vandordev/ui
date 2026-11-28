// Installs a happy-dom window as Node globals for React client rendering tests; returns the window.
const globalsToInstall = [
  "window",
  "document",
  "navigator",
  "HTMLElement",
  "HTMLButtonElement",
  "HTMLInputElement",
  "Element",
  "Node",
  "NodeFilter",
  "MutationObserver",
  "ResizeObserver",
  "Event",
  "CustomEvent",
  "KeyboardEvent",
  "MouseEvent",
  "PointerEvent",
  "getComputedStyle",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "SVGElement",
];

const installDom = async (settings = {}) => {
  const { Window } = await import("happy-dom");
  const dom = new Window({ settings, url: "http://localhost" });
  for (const name of globalsToInstall) {
    Object.defineProperty(globalThis, name, {
      configurable: true,
      value: name === "window" ? dom : dom[name],
      writable: true,
    });
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
};

module.exports = { installDom };
