/* eslint-disable global-require, require-await */
const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const { createJiti } = require("jiti");

const { installDom } = require("./fixtures/happy-dom.cjs");

const ready = installDom();
const load = (path) =>
  createJiti(__filename, { fsCache: false, jsx: { runtime: "automatic" } })(
    path
  );

const mountCopyable = async (props, clipboard) => {
  const React = require("react");
  const { createRoot } = require("react-dom/client");
  const { CopyableId } = load("../registry/new-york/copyable-id.tsx");
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: clipboard,
  });
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await React.act(async () =>
    root.render(React.createElement(CopyableId, props))
  );
  return { React, host, root };
};

after(async () => {
  const dom = await ready;
  await dom.happyDOM.close();
});

test("CopyableId copies the full value and announces success", async () => {
  await ready;
  const written = [];
  const { React, host, root } = await mountCopyable(
    { display: "•••• 7890", label: "account number", value: "1234567890" },
    { writeText: async (text) => written.push(text) }
  );
  const button = host.querySelector("button");
  assert.equal(button.getAttribute("aria-label"), "Copy account number");
  assert.match(host.textContent, /•••• 7890/);
  await React.act(async () => button.click());
  assert.deepEqual(written, ["1234567890"]);
  assert.equal(button.getAttribute("aria-label"), "account number copied");
  assert.equal(
    host.querySelector('[role="status"]').textContent,
    "account number copied"
  );
  await React.act(async () => root.unmount());
});

test("CopyableId stays silent when the clipboard is denied and supports localized labels", async () => {
  await ready;
  const { React, host, root } = await mountCopyable(
    {
      label: "ID",
      labels: {
        copied: (label) => `${label} disalin`,
        copy: (label) => `Salin ${label}`,
      },
      value: "org_01HZX9",
    },
    {
      writeText: () => Promise.reject(new Error("denied")),
    }
  );
  const button = host.querySelector("button");
  assert.equal(button.getAttribute("aria-label"), "Salin ID");
  await React.act(async () => button.click());
  assert.equal(button.getAttribute("aria-label"), "Salin ID");
  assert.equal(host.querySelector('[role="status"]').textContent, "");
  await React.act(async () => root.unmount());
});

test("CopyableId middle-truncates long values but keeps the full value as the title", async () => {
  await ready;
  const { React, host, root } = await mountCopyable(
    {
      label: "payment ID",
      truncate: "middle",
      value: "pay_01HZX9KQ3M7V2T8R4N6P",
    },
    { writeText: () => Promise.resolve() }
  );
  const text = host.querySelector("[title]");
  assert.equal(text.getAttribute("title"), "pay_01HZX9KQ3M7V2T8R4N6P");
  assert.equal(text.textContent, "pay_01HZX9…8R4N6P");
  await React.act(async () => root.unmount());
});
