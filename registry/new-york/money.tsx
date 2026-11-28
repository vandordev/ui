/* eslint-disable unicorn/prefer-bigint-literals -- tsconfig targets ES2017, where bigint literals (0n) do not compile. */
import { cn } from "cn";

export interface MoneyProps {
  /** Integer minor units as an exact decimal string, e.g. "125000000". */
  amount: string;
  /** ISO 4217 code. */
  currency: string;
  /** "negative" renders the magnitude as a deduction (refunds); "auto" follows the amount's own sign. */
  sign?: "auto" | "negative";
  /** BCP 47 locale for grouping, decimals and symbol placement. */
  locale?: string;
  className?: string;
}

const placeholder = "—";

// IDR is whole rupiah in practice, although ICU lists two minor digits.
/** Minor-unit exponent of a currency (IDR 0, USD 2); null when unsupported. */
export const exponentOf = (currency: string): number | null => {
  if (currency === "IDR") {
    return 0;
  }
  try {
    return (
      new Intl.NumberFormat("en-US", {
        currency,
        style: "currency",
      }).resolvedOptions().maximumFractionDigits ?? null
    );
  } catch {
    return null;
  }
};

export const formatMoney = (
  amount: string,
  currency: string,
  sign: "auto" | "negative" = "auto",
  locale = "en-US"
): string => {
  if (!/^-?\d+$/.test(amount)) {
    return placeholder;
  }
  const exponent = exponentOf(currency);
  if (exponent === null) {
    return placeholder;
  }
  const minor = BigInt(amount);
  const magnitude = minor < BigInt(0) ? -minor : minor;
  const scale = BigInt(10) ** BigInt(exponent);
  // Exact decimal string: Intl formats numeric strings without a float round-trip.
  const decimal =
    exponent === 0
      ? `${magnitude}`
      : `${magnitude / scale}.${String(magnitude % scale).padStart(exponent, "0")}`;
  // Intl accepts numeric strings; the template type is just wider than StringNumericLiteral.
  const text = new Intl.NumberFormat(locale, {
    currency,
    maximumFractionDigits: exponent,
    minimumFractionDigits: exponent,
    style: "currency",
  }).format(decimal as Intl.StringNumericLiteral);
  const negative =
    magnitude !== BigInt(0) && (sign === "negative" || minor < BigInt(0));
  return negative ? `−${text}` : text;
};

export const Money = ({
  amount,
  currency,
  sign = "auto",
  locale,
  className,
}: MoneyProps) => (
  <span
    data-slot="money"
    className={cn("tabular-nums whitespace-nowrap", className)}
  >
    {formatMoney(amount, currency, sign, locale)}
  </span>
);
