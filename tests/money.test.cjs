const assert = require("node:assert/strict");
const test = require("node:test");
const { createJiti } = require("jiti");

const { formatMoney } = createJiti(__filename, {
  fsCache: false,
  jsx: { runtime: "automatic" },
})("../registry/new-york/money.tsx");
// Intl separates the symbol with a no-break space in some locales; compare on plain spaces.
const plain = (text) => text.replaceAll(" ", " ");

test("Money formats integer minor units per currency exponent and locale", () => {
  assert.equal(
    plain(formatMoney("125000000", "IDR", "auto", "id-ID")),
    "Rp 125.000.000"
  );
  assert.equal(formatMoney("1999", "USD"), "$19.99");
  assert.equal(formatMoney("5", "USD"), "$0.05");
  assert.equal(formatMoney("1500", "JPY"), "¥1,500");
  assert.equal(
    plain(formatMoney("123456", "EUR", "auto", "de-DE")),
    "1.234,56 €"
  );
});

test("Money signs refunds and negatives with a true minus, never zero", () => {
  assert.equal(formatMoney("1999", "USD", "negative"), "−$19.99");
  assert.equal(formatMoney("-1999", "USD"), "−$19.99");
  assert.equal(formatMoney("0", "USD", "negative"), "$0.00");
  assert.equal(formatMoney("-0", "USD"), "$0.00");
});

test("Money stays exact beyond the safe integer range", () => {
  assert.equal(
    plain(formatMoney("9007199254740993", "IDR", "auto", "id-ID")),
    "Rp 9.007.199.254.740.993"
  );
});

test("Money renders a placeholder for malformed amounts and unsupported currencies", () => {
  for (const amount of ["", "12.5", "1e3", "abc", " 12"]) {
    assert.equal(formatMoney(amount, "USD"), "—", amount);
  }
  assert.equal(formatMoney("100", "XXX1"), "—");
});
