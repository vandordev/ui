import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { Badge } from "./badge";
import { BoringAvatar } from "./boring-avatar";
import { Button } from "./button";
import { Collection } from "./collection";
import type { CollectionColumn, CollectionSort } from "./collection";

interface Payment {
  id: string;
  name: string;
  email?: string;
  method: string;
  amount: number;
  status: [string, "success-light" | "warning-light" | "destructive-light"];
  date: string;
}
const payments: Payment[] = [
  {
    amount: 15_000,
    date: "2026-11-18",
    email: "ada@example.test",
    id: "pay_0001",
    method: "Bank transfer",
    name: "Ada Lovelace",
    status: ["Succeeded", "success-light"],
  },
  {
    amount: 2500,
    date: "2026-11-18",
    email: "grace@example.test",
    id: "pay_0002",
    method: "QRIS",
    name: "Grace Hopper",
    status: ["Pending", "warning-light"],
  },
  {
    amount: 890,
    date: "2026-11-17",
    id: "pay_0003",
    method: "Card",
    name: "Anonymous buyer",
    status: ["Failed", "destructive-light"],
  },
  {
    amount: 127_500,
    date: "2026-11-16",
    email: "finance@consolidated.example.test",
    id: "pay_0004",
    method: "Virtual account",
    name: "International Consolidated Digital Holdings Limited",
    status: ["Succeeded", "success-light"],
  },
];
const usd = (value: number) => `$${value.toLocaleString("en-US")}`;
const day = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const paymentColumns: CollectionColumn<Payment>[] = [
  {
    cell: (payment) => (
      <span className="flex flex-col gap-0.5">
        <span>{payment.name}</span>
        {payment.email && (
          <span className="text-xs font-normal text-muted-foreground">
            {payment.email}
          </span>
        )}
      </span>
    ),
    header: "Buyer",
    id: "buyer",
  },
  { cell: (payment) => payment.method, header: "Method", id: "method" },
  {
    align: "end",
    cell: (payment) => usd(payment.amount),
    header: "Amount",
    id: "amount",
    sortable: true,
  },
  {
    cell: (payment) => (
      <Badge variant={payment.status[1]}>{payment.status[0]}</Badge>
    ),
    header: "Status",
    id: "status",
  },
  {
    cell: (payment) => day(payment.date),
    header: "Created",
    id: "created",
    sortable: true,
  },
];

const SortablePayments = () => {
  const [sort, setSort] = useState<CollectionSort>({
    direction: "desc",
    id: "created",
  });
  const sign = sort.direction === "asc" ? 1 : -1;
  const sorted = [...payments].toSorted(
    (a, b) =>
      sign *
      (sort.id === "amount"
        ? a.amount - b.amount
        : a.date.localeCompare(b.date))
  );
  return (
    <Collection
      label="Payments"
      items={sorted}
      columns={paymentColumns}
      getKey={(payment) => payment.id}
      // eslint-disable-next-line jsx-a11y/anchor-has-content -- Collection fills the link with the row title
      getLink={(payment) => <a href={`#${payment.id}`} />}
      sort={sort}
      onSortChange={setSort}
      labels={{
        sortAscending: "sort ascending",
        sortDescending: "sort descending",
      }}
    />
  );
};

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  externalId?: string;
}
const customers: Customer[] = [
  {
    email: "ada@example.test",
    externalId: "CRM-1042",
    id: "cus_1",
    name: "Ada Lovelace",
    phone: "+62 812-3456-7890",
  },
  {
    email: "grace@example.test",
    id: "cus_2",
    name: "Grace Hopper",
    phone: "+62 813-2222-1111",
  },
  {
    email: "alan.turing@example.test",
    externalId: "CRM-2210",
    id: "cus_3",
    name: "Alan Turing",
  },
  {
    email: "katherine@example.test",
    externalId: "CRM-3301",
    id: "cus_4",
    name: "Katherine Coleman Goble Johnson Moore",
    phone: "+62 811-0000-1234",
  },
  { email: "linus@example.test", id: "cus_5", name: "Linus Pauling" },
];
const customerColumns: CollectionColumn<Customer>[] = [
  { cell: (customer) => customer.name, header: "Customers", id: "name" },
  {
    cell: (customer) => (
      <BoringAvatar name={customer.id} variant="beam" size={40} />
    ),
    header: "Avatar",
    id: "avatar",
    slot: "media",
  },
  { cell: (customer) => customer.email, header: "Email", id: "email" },
  { cell: (customer) => customer.phone ?? "—", header: "Phone", id: "phone" },
  {
    cell: (customer) => customer.externalId ?? "—",
    header: "External ID",
    id: "external",
    inlineLabel: true,
  },
];

interface Key {
  id: string;
  name: string;
  prefix: string;
  created: string;
  used?: string;
  active: boolean;
}
const keys: Key[] = [
  {
    active: true,
    created: "2026-11-12",
    id: "key_1",
    name: "Production server",
    prefix: "zk_a1b2",
    used: "2026-11-20",
  },
  {
    active: true,
    created: "2026-11-03",
    id: "key_2",
    name: "Staging",
    prefix: "zk_c3d4",
  },
  {
    active: false,
    created: "2026-09-01",
    id: "key_3",
    name: "Legacy integration",
    prefix: "zk_e5f6",
    used: "2026-10-30",
  },
];
const keyColumns: CollectionColumn<Key>[] = [
  {
    cell: (key) => (
      <span className="flex flex-col gap-0.5">
        <span className="font-medium">{key.name}</span>
        <span className="font-mono text-xs text-muted-foreground">
          {key.prefix}…
        </span>
      </span>
    ),
    header: "Key",
    id: "name",
  },
  {
    cell: (key) => day(key.created),
    header: "Created",
    id: "created",
    inlineLabel: true,
  },
  {
    cell: (key) => (key.used ? day(key.used) : "Never"),
    header: "Last used",
    id: "used",
    inlineLabel: true,
  },
  {
    cell: (key) => (
      <Badge variant={key.active ? "success-light" : "outline"}>
        {key.active ? "Active" : "Revoked"}
      </Badge>
    ),
    header: "Status",
    id: "status",
  },
  {
    cell: (key) =>
      key.active ? (
        <Button type="button" variant="outline" size="sm">
          Cabut
        </Button>
      ) : null,
    header: "Actions",
    id: "actions",
    slot: "actions",
  },
];

const narrow = [
  (Story: () => React.ReactNode) => <div className="max-w-md">{Story()}</div>,
];
const meta = {
  argTypes: {
    columns: { control: false },
    getKey: { control: false },
    getLink: { control: false },
    items: { control: false },
  },
  args: { columns: [], getKey: () => "", items: [], label: "Payments" },
  component: Collection,
  parameters: { layout: "padded" },
  render: () => <SortablePayments />,
  title: "Vandor UI/Collection",
} satisfies Meta<typeof Collection>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Transactions compare down a column: a table, the whole row opens the payment, Amount and Created sort. */
export const Table: Story = {};
/** Under 42rem of its own width the same definition stacks: title, amount top right, meta below. */
export const TableNarrow: Story = { decorators: narrow };
/** Records without a page do not look clickable; their controls stay usable. Ambiguous dates carry a label when stacked. */
export const TableWithActions: Story = {
  render: () => (
    <Collection
      label="API key"
      items={keys}
      columns={keyColumns}
      getKey={(key) => key.id}
    />
  ),
};
export const TableWithActionsNarrow: Story = {
  ...TableWithActions,
  decorators: narrow,
};
/** Records with a face: the same list as cards, several per row, like simple ID cards; the whole card opens the customer. */
export const Cards: Story = {
  render: () => (
    <Collection
      label="Customers"
      layout="cards"
      items={customers}
      columns={customerColumns}
      getKey={(customer) => customer.id}
      // eslint-disable-next-line jsx-a11y/anchor-has-content -- Collection fills the link with the row title
      getLink={(customer) => <a href={`#${customer.id}`} />}
    />
  ),
};
export const CardsNarrow: Story = { ...Cards, decorators: narrow };
