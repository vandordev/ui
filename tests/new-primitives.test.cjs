/* eslint-disable global-require, require-await */
const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { createJiti } = require("jiti");

const { installDom } = require("./fixtures/happy-dom.cjs");

const load = (path) =>
  createJiti(__filename, { fsCache: false, jsx: { runtime: "automatic" } })(
    path
  );
const el = React.createElement;
const ready = installDom();
after(async () => {
  const dom = await ready;
  await dom.happyDOM.close();
});

test("DisplayHeading renders a real heading at the requested level", () => {
  const { DisplayHeading } = load("../registry/new-york/display-heading.tsx");
  assert.match(renderToStaticMarkup(el(DisplayHeading, null, "Hi")), /^<h1 /);
  assert.match(
    renderToStaticMarkup(el(DisplayHeading, { as: "h2" }, "Hi")),
    /^<h2 [^>]*class="[^"]*wrap-break-word/
  );
});

test("Table parts keep native semantics and default header scope", () => {
  const table = load("../registry/new-york/table.tsx");
  const html = renderToStaticMarkup(
    el(
      table.Table,
      { "aria-label": "Invoices" },
      el(
        table.TableHeader,
        null,
        el(table.TableRow, null, el(table.TableHead, null, "ID"))
      ),
      el(
        table.TableBody,
        null,
        el(table.TableRow, null, el(table.TableHead, { scope: "row" }, "INV-1"))
      )
    )
  );
  assert.match(
    html,
    /^<table data-slot="table" class="[^"]*" aria-label="Invoices">/
  );
  assert.match(
    html,
    /<thead[^>]*><tr[^>]*><th data-slot="table-head" scope="col"/
  );
  assert.match(
    html,
    /<tbody[^>]*><tr[^>]*><th data-slot="table-head" scope="row"/
  );
});

test("QrCode encodes UTF-8 locally into a labelled, quiet-zoned square SVG", () => {
  const { QrCode } = load("../registry/new-york/qr-code.tsx");
  const html = renderToStaticMarkup(
    el(QrCode, { label: "Pay invoice", value: "café 😀" })
  );
  const [, count] = html.match(/viewBox="0 0 (\d+) \1"/) ?? [];
  assert.ok(
    Number(count) >= 21 + 8,
    "version 1 or larger plus a 4-module quiet zone"
  );
  assert.match(html, /role="img"/);
  assert.match(html, /aria-label="Pay invoice"/);
  assert.match(html, /width="192" height="192"/);
  assert.match(html, /fill="#fff"/);
  assert.match(html, /<path d="M\d+ \d+h1v1h-1z/);
  const qrcode = require("qrcode-generator");
  assert.deepEqual(qrcode.stringToBytes("é"), [0xC3, 0xA9]);
});

test("JsonView pretty-prints values, survives circular input and toggles long content", async () => {
  await ready;
  const { JsonView } = load("../registry/new-york/json-view.tsx");
  assert.match(
    renderToStaticMarkup(el(JsonView, { label: "Payload", value: { a: 1 } })),
    /<pre[^>]*>\{\n {2}&quot;a&quot;: 1\n\}<\/pre>/
  );
  const circular = {};
  circular.self = circular;
  assert.match(
    renderToStaticMarkup(el(JsonView, { label: "Payload", value: circular })),
    /<pre[^>]*>—<\/pre>/
  );
  const { createRoot } = require("react-dom/client");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  // happy-dom does no layout; report a tall pre so the collapse logic engages.
  Object.defineProperty(window.HTMLElement.prototype, "scrollHeight", {
    configurable: true,
    get: () => 500,
  });
  try {
    await React.act(async () =>
      root.render(
        el(JsonView, { label: "Payload", maxHeight: 100, value: { a: 1 } })
      )
    );
    const toggle = [...host.querySelectorAll("button")].find(
      (button) => button.textContent === "Show all"
    );
    assert.equal(toggle.getAttribute("aria-expanded"), "false");
    assert.equal(host.querySelector("pre").style.maxHeight, "100px");
    await React.act(async () => toggle.click());
    assert.equal(toggle.textContent, "Show less");
    assert.equal(host.querySelector("pre").style.maxHeight, "");
  } finally {
    delete window.HTMLElement.prototype.scrollHeight;
    await React.act(async () => root.unmount());
  }
});

test("RadioGroup selects with clicks, reports the value and honours disabled", async () => {
  await ready;
  const { RadioGroup, RadioGroupItem } = load(
    "../registry/new-york/radio-group.tsx"
  );
  const { createRoot } = require("react-dom/client");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const changes = [];
  const render = (props) =>
    React.act(async () =>
      root.render(
        el(
          RadioGroup,
          {
            "aria-label": "Method",
            defaultValue: "bank",
            onValueChange: (v) => changes.push(v),
            ...props,
          },
          el(RadioGroupItem, {
            animated: false,
            "aria-label": "Bank",
            value: "bank",
          }),
          el(RadioGroupItem, {
            animated: false,
            "aria-label": "Card",
            value: "card",
          })
        )
      )
    );
  try {
    await render({});
    const radios = () => [...host.querySelectorAll('[role="radio"]')];
    assert.deepEqual(
      radios().map((r) => r.getAttribute("aria-checked")),
      ["true", "false"]
    );
    await React.act(async () => radios()[1].click());
    assert.deepEqual(changes, ["card"]);
    assert.deepEqual(
      radios().map((r) => r.getAttribute("aria-checked")),
      ["false", "true"]
    );
    await React.act(async () => root.unmount());
    const disabledRoot = createRoot(host);
    await React.act(async () =>
      disabledRoot.render(
        el(
          RadioGroup,
          {
            "aria-label": "Method",
            defaultValue: "bank",
            disabled: true,
            onValueChange: (v) => changes.push(v),
          },
          el(RadioGroupItem, {
            animated: false,
            "aria-label": "Bank",
            value: "bank",
          }),
          el(RadioGroupItem, {
            animated: false,
            "aria-label": "Card",
            value: "card",
          })
        )
      )
    );
    await React.act(async () => radios()[1].click());
    assert.deepEqual(changes, ["card"], "disabled group ignores clicks");
    await React.act(async () => disabledRoot.unmount());
  } finally {
    host.remove();
  }
});
