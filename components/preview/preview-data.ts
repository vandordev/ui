// Fictional sample data for the /preview pages. Nothing here is real customer data.
export const people = [
  { email: "ada@example.com", name: "Ada Lovelace" },
  { email: "grace@example.com", name: "Grace Hopper" },
  { email: "alan@example.com", name: "Alan Turing" },
  { email: "katherine@example.com", name: "Katherine Johnson" },
  { email: "linus@example.com", name: "Linus Pauling" },
] as const;

export type PaymentStatus = "failed" | "pending" | "succeeded";

export interface Payment {
  amount: number;
  buyer: string;
  date: string;
  id: string;
  method: string;
  status: PaymentStatus;
}

export const payments: readonly Payment[] = [
  {
    amount: 1250,
    buyer: "Ada Lovelace",
    date: "Nov 24",
    id: "pay_1042",
    method: "Card",
    status: "succeeded",
  },
  {
    amount: 89,
    buyer: "Grace Hopper",
    date: "Nov 24",
    id: "pay_1041",
    method: "Bank transfer",
    status: "pending",
  },
  {
    amount: 420.5,
    buyer: "Alan Turing",
    date: "Nov 23",
    id: "pay_1040",
    method: "Card",
    status: "succeeded",
  },
  {
    amount: 64,
    buyer: "Katherine Johnson",
    date: "Nov 23",
    id: "pay_1039",
    method: "QRIS",
    status: "failed",
  },
  {
    amount: 2300,
    buyer: "Linus Pauling",
    date: "Nov 22",
    id: "pay_1038",
    method: "Bank transfer",
    status: "succeeded",
  },
  {
    amount: 15,
    buyer: "Ada Lovelace",
    date: "Nov 21",
    id: "pay_1037",
    method: "Card",
    status: "succeeded",
  },
];

export const revenueTrend = Array.from({ length: 14 }, (_, index) => ({
  label: `Nov ${index + 11}`,
  value: 1800 + ((index * 7919) % 2600) + index * 120,
}));

export const methodShare = [
  { key: "card", label: "Card", value: 612 },
  { key: "bank", label: "Bank transfer", value: 401 },
  { key: "qris", label: "QRIS", value: 238 },
  { key: "other", label: "Other", value: 77 },
];

export const usd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    style: "currency",
  }).format(value);
