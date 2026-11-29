const assert = require("node:assert/strict");
const { readdirSync, readFileSync } = require("node:fs");
const test = require("node:test");

const dir = "registry/new-york";
const names = readdirSync(dir).filter(
  (name) => name.endsWith(".tsx") && !name.endsWith(".stories.tsx")
);
const sources = names.map((name) => [
  name,
  readFileSync(`${dir}/${name}`, "utf-8"),
]);
const read = (name) => readFileSync(`${dir}/${name}`, "utf-8");

// Tailwind resets <button> to the default cursor, so every enabled clickable control must opt in.
// calendar renders a day button whose class is merged from its own cell classes; input-phone's
// <button> is the Select trigger, which already carries cursor-pointer.
const inherited = new Set(["calendar.tsx", "input-phone.tsx"]);

test("every raw <button> in the registry declares a pointer cursor", () => {
  const missing = [];
  for (const [name, source] of sources) {
    if (inherited.has(name)) {
      continue;
    }
    let index = source.indexOf("<button");
    while (index !== -1) {
      const tag = source.slice(index, index + 900);
      // autocomplete.tsx shares one `action` class, asserted below.
      if (!/cursor-pointer|cn\(action/.test(tag)) {
        const line = source.slice(0, index).split("\n").length;
        missing.push(`${name}:${line}`);
      }
      index = source.indexOf("<button", index + 1);
    }
  }
  assert.deepEqual(missing, []);
});

test("interactive primitives declare a pointer cursor and a not-allowed disabled state", () => {
  const expectations = {
    "accordion.tsx": "cursor-pointer",
    "autocomplete.tsx": "relative flex w-full min-w-0 cursor-pointer",
    "checkbox.tsx": "peer relative flex size-4 shrink-0 cursor-pointer",
    "command-palette.tsx": "flex h-9 cursor-pointer",
    "dropdown.tsx": "relative flex cursor-pointer",
    "radio-group.tsx": "peer relative flex size-4 shrink-0 cursor-pointer",
    "select.tsx": "relative flex w-full cursor-pointer",
    "switch.tsx":
      "peer group/switch relative inline-flex shrink-0 cursor-pointer",
    "tabs.tsx": "relative inline-flex shrink-0 cursor-pointer",
  };
  for (const [file, fragment] of Object.entries(expectations)) {
    const source = read(file);
    assert.ok(source.includes(fragment), `${file} is missing ${fragment}`);
  }
  const autocomplete = read("autocomplete.tsx");
  assert.match(autocomplete, /const action =\s+"[^"]*cursor-pointer/);
  for (const file of ["checkbox.tsx", "radio-group.tsx", "switch.tsx"]) {
    const source = read(file);
    assert.ok(source.includes("data-disabled:cursor-not-allowed"), file);
  }
});
