import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";
import type { MoneyProps } from "@/registry/new-york/money";

export const moneyProps = {
  amount: {
    control: {
      initialValue: "125000000",
      kind: "text",
      label: "Amount (minor units)",
    },
    defaultValue: "Required",
    description:
      'Integer minor units as an exact decimal string, e.g. "1999" for $19.99. Strings avoid float rounding and stay exact beyond 2^53. Anything else renders "—".',
    type: "string",
  },
  className: {
    defaultValue: "Not set",
    description: "Classes merged with tabular-nums and whitespace-nowrap.",
    type: "string",
  },
  currency: {
    control: {
      initialValue: "IDR",
      kind: "select",
      label: "Currency",
      options: ["IDR", "USD", "EUR", "JPY"],
    },
    defaultValue: "Required",
    description:
      'ISO 4217 code. The minor-unit exponent comes from Intl (USD 2, JPY 0); IDR is treated as whole rupiah. Unsupported codes render "—".',
    type: "string",
  },
  locale: {
    control: {
      initialValue: "id-ID",
      kind: "select",
      label: "Locale",
      options: ["en-US", "id-ID", "de-DE", "ja-JP"],
    },
    defaultValue: '"en-US"',
    description:
      "BCP 47 locale for grouping, decimals and symbol placement, passed to Intl.NumberFormat.",
    type: "string",
  },
  sign: {
    control: {
      initialValue: "auto" as "auto" | "negative",
      kind: "select",
      label: "Sign",
      options: ["auto", "negative"],
    },
    defaultValue: '"auto"',
    description:
      "auto follows the amount's own sign; negative renders the magnitude as a deduction (refunds). Zero is never negative. Uses a true minus sign (−).",
    type: '"auto" | "negative"',
  },
} satisfies Record<string, PropDefinition>;

export const getMoneyDefaults = () => getPlaygroundDefaults(moneyProps);
export type MoneyPlaygroundValues = ReturnType<typeof getMoneyDefaults>;

export const getMoneyPreviewProps = (values: MoneyPlaygroundValues) =>
  ({
    amount: values.amount,
    currency: values.currency,
    locale: values.locale,
    sign: values.sign,
  }) satisfies MoneyProps;

export const getMoneyCode = (values: MoneyPlaygroundValues) => {
  const sign = values.sign === "auto" ? "" : ` sign="${values.sign}"`;
  return `import { Money } from "@/components/ui/money";

export const MoneyDemo = () => (
  <Money amount=${JSON.stringify(values.amount)} currency=${JSON.stringify(values.currency)} locale=${JSON.stringify(values.locale)}${sign} />
);`;
};
