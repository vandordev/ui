/* eslint-disable global-require, require-await */
const assert = require("node:assert/strict");
const { after, test } = require("node:test");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { createJiti } = require("jiti");

const { installDom } = require("./fixtures/happy-dom.cjs");

const el = React.createElement;
const noop = Function.prototype;
const load = (path, alias = {}) =>
  createJiti(__filename, {
    alias,
    fsCache: false,
    jsx: { runtime: "automatic" },
    moduleCache: false,
  })(path);
const ready = installDom();
after(async () => {
  const dom = await ready;
  await dom.happyDOM.close();
});

const visible = () =>
  [...document.querySelectorAll('[role="option"]')].map((option) =>
    option.textContent.trim()
  );

const mount = async (element) => {
  const { createRoot } = require("react-dom/client");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await React.act(async () => root.render(element));
  return {
    host,
    unmount: async () => {
      await React.act(async () => root.unmount());
      host.remove();
    },
  };
};

const payments = [
  { amount: 150, buyer: "Ada", id: "p1", note: "" },
  { amount: 25, buyer: "Grace", id: "p2", note: "Refund" },
];
const columns = [
  { cell: (item) => item.buyer, header: "Buyer", id: "buyer" },
  { cell: (item) => item.note || null, header: "Note", id: "note" },
  {
    align: "end",
    cell: (item) => `$${item.amount}`,
    header: "Amount",
    id: "amount",
    sortable: true,
  },
];

test("Collection names its table, marks the active sort and shows a dash for missing values", () => {
  const { Collection } = load("../registry/new-york/collection.tsx");
  const html = renderToStaticMarkup(
    el(Collection, {
      columns,
      getKey: (item) => item.id,
      items: payments,
      label: "Payments",
      onSortChange: noop,
      sort: { direction: "desc", id: "amount" },
    })
  );
  assert.match(html, /<caption class="sr-only">Payments<\/caption>/);
  assert.match(html, /<th[^>]*aria-sort="descending"/);
  assert.match(html, /aria-label="Amount, sort ascending"/);
  assert.match(html, />—</);
});

test("Collection reports the next sort without reordering items itself", async () => {
  await ready;
  const { Collection } = load("../registry/new-york/collection.tsx");
  const sorts = [];
  const { host, unmount } = await mount(
    el(Collection, {
      columns,
      getKey: (item) => item.id,
      items: payments,
      label: "Payments",
      onSortChange: (sort) => sorts.push(sort),
      sort: { direction: "desc", id: "amount" },
    })
  );
  const button = host.querySelector('[aria-label="Amount, sort ascending"]');
  assert.ok(button, "sortable header is a named button");
  await React.act(async () => button.click());
  assert.deepEqual(sorts, [{ direction: "asc", id: "amount" }]);
  await unmount();
});

test("FilterBar shows active filters as removable chips and offers Clear", async () => {
  await ready;
  const { FilterBar } = load("../registry/new-york/filter-bar.tsx");
  const changes = [];
  let cleared = 0;
  const { host, unmount } = await mount(
    el(FilterBar, {
      filters: [
        {
          id: "status",
          label: "Status",
          onChange: (value) => changes.push(value),
          options: [{ label: "Failed", value: "failed" }],
          value: "failed",
        },
      ],
      onClear: () => {
        cleared += 1;
      },
      search: { onChange: noop, placeholder: "Search", value: "" },
    })
  );
  const remove = host.querySelector('[aria-label="Remove Status filter"]');
  assert.ok(remove, "chip has a named remove button");
  await React.act(async () => remove.click());
  assert.deepEqual(changes, [""]);
  const clear = [...host.querySelectorAll("button")].find(
    (button) => button.textContent.trim() === "Clear filters"
  );
  assert.ok(clear, "Clear is offered while a filter is active");
  await React.act(async () => clear.click());
  assert.equal(cleared, 1);
  await unmount();
});

test("CommandPalette filters items as you type and selects with Enter", async () => {
  await ready;
  const { CommandPalette } = load("../registry/new-york/command-palette.tsx");
  const selected = [];
  const opens = [];
  const items = [
    { group: "Pages", id: "overview", label: "Overview" },
    { group: "Pages", id: "payments", label: "Payments" },
    { group: "Settings", id: "settings", label: "Workspace settings" },
  ];
  const { unmount } = await mount(
    el(CommandPalette, {
      items,
      onOpenChange: (open) => opens.push(open),
      onSelect: (item) => selected.push(item.id),
      open: true,
    })
  );
  const input = document.querySelector('input[aria-label="Command palette"]');
  assert.ok(input, "dialog input is labelled");
  assert.equal(visible().length, 3);
  await React.act(async () => {
    input.focus();
    const setValue = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value"
    ).set;
    setValue.call(input, "pay");
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  assert.deepEqual(
    visible().map((text) => text.replace(/Open$/, "").trim()),
    ["Payments"]
  );
  await React.act(async () => {
    input.dispatchEvent(
      new window.KeyboardEvent("keydown", { bubbles: true, key: "ArrowDown" })
    );
  });
  await React.act(async () => {
    input.dispatchEvent(
      new window.KeyboardEvent("keydown", { bubbles: true, key: "Enter" })
    );
  });
  assert.deepEqual(selected, ["payments"]);
  assert.ok(opens.includes(false), "palette closes itself on select");
  await unmount();
});

test("Chart figures carry a hidden data table with exact values", () => {
  const { AreaTrend, Donut, chartRamp } = load(
    "../registry/new-york/chart.tsx"
  );
  const trend = renderToStaticMarkup(
    el(AreaTrend, {
      data: [
        { label: "1 Nov", value: 1200 },
        { label: "2 Nov", value: 3400 },
      ],
      formatValue: (value) => `$${value}`,
      label: "Daily revenue",
    })
  );
  assert.match(trend, /<figure[^>]*aria-label="Daily revenue"/);
  assert.match(trend, /<div class="sr-only"><table>/);
  assert.match(trend, /<th scope="row">1 Nov<\/th><td>\$1200<\/td>/);
  const donut = renderToStaticMarkup(
    el(Donut, {
      center: { caption: "payments", value: "3" },
      data: [
        { key: "a", label: "A", value: 2 },
        { key: "b", label: "B", value: 1 },
      ],
      formatValue: String,
      label: "Share",
    })
  );
  assert.match(donut, /<th scope="row">A<\/th><td>2<\/td>/);
  assert.deepEqual(chartRamp, [
    "var(--viz-1)",
    "var(--viz-2)",
    "var(--viz-3)",
    "var(--viz-4)",
    "var(--viz-5)",
  ]);
});

test("WobbleCard follows a mouse pointer and stays still under reduced motion", async () => {
  await ready;
  const stubPath = require.resolve("./fixtures/motion-react-stub.cjs");
  const stub = require(stubPath).__motionStub;
  const move = async (reducedMotion) => {
    stub.reducedMotion = reducedMotion;
    stub.calls.length = 0;
    const { WobbleCard } = load("../registry/new-york/wobble-card.tsx", {
      "motion/react": stubPath,
    });
    const { host, unmount } = await mount(el(WobbleCard, null, "Payments"));
    const card = host.querySelector('[data-slot="wobble-card"]');
    await React.act(async () => {
      card.dispatchEvent(
        new window.PointerEvent("pointermove", {
          bubbles: true,
          clientX: 100,
          clientY: 40,
          pointerType: "mouse",
        })
      );
    });
    // happy-dom drops transform from the style attribute; the rendered style prop is the contract.
    const section = stub.calls.findLast(
      (call) => call["data-slot"] === "wobble-card"
    );
    const { transform } = section.style;
    await unmount();
    return transform;
  };
  try {
    assert.equal(await move(false), "translate3d(5px, 2px, 0)");
    assert.equal(await move(true), undefined);
  } finally {
    stub.reducedMotion = false;
  }
});
