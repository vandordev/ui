const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { createJiti } = require("jiti");
const registry = require("../registry.json");

const jiti = createJiti(__filename, {
  alias: { "@": process.cwd() },
  fsCache: false,
});
const MOTION_TOKENS_URL = "https://vandor-ui.vercel.app/r/motion-tokens.json";

test("motion-tokens item ships the CSS motion variables", () => {
  const item = registry.items.find(({ name }) => name === "motion-tokens");
  assert.equal(item?.type, "registry:item");
  assert.deepEqual(item.cssVars.light, {
    "ease-in-out": "cubic-bezier(0.65, 0, 0.35, 1)",
    "ease-out": "cubic-bezier(0.22, 1, 0.36, 1)",
    "motion-base": "200ms",
    "motion-fast": "120ms",
    "motion-slow": "320ms",
  });
});

test("motionTokens mirrors the CSS variables in seconds", () => {
  const { motionTokens } = jiti("../registry/new-york/motion-tokens.ts");
  assert.deepEqual(motionTokens, {
    base: 0.2,
    easeInOut: [0.65, 0, 0.35, 1],
    easeOut: [0.22, 1, 0.36, 1],
    fast: 0.12,
    slow: 0.32,
  });
});

test("every item using motion tokens declares the registry dependency", () => {
  const usesTokens = (file) =>
    /from "\.\/motion-tokens"|\(--(motion|ease)-/.test(
      fs.readFileSync(path.join(process.cwd(), file.path), "utf-8")
    );
  for (const item of registry.items) {
    const skipped =
      item.name === "motion-tokens" || item.name.endsWith("-stories");
    if (skipped || !(item.files ?? []).some(usesTokens)) {
      continue;
    }
    assert.ok(
      item.registryDependencies?.includes(MOTION_TOKENS_URL),
      `${item.name} uses motion tokens without depending on motion-tokens`
    );
  }
});
