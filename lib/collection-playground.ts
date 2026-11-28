import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";

export interface CollectionPlaygroundPayment {
  amount: number;
  buyer: string;
  date: string;
  id: string;
  method: string;
  status: string;
}

export const collectionPayments: readonly CollectionPlaygroundPayment[] = [
  {
    amount: 150,
    buyer: "Ada Lovelace",
    date: "2026-11-18",
    id: "pay_0001",
    method: "Bank transfer",
    status: "Succeeded",
  },
  {
    amount: 25,
    buyer: "Grace Hopper",
    date: "2026-11-18",
    id: "pay_0002",
    method: "QRIS",
    status: "Pending",
  },
  {
    amount: 8.9,
    buyer: "Anonymous buyer",
    date: "2026-11-17",
    id: "pay_0003",
    method: "Card",
    status: "Failed",
  },
  {
    amount: 1275,
    buyer: "International Consolidated Digital Holdings Limited",
    date: "2026-11-16",
    id: "pay_0004",
    method: "Virtual account",
    status: "Succeeded",
  },
];

export const collectionProps = {
  columns: {
    defaultValue: "Required",
    description:
      "Columns with id, header and cell. align end right-aligns with tabular figures; slot places a column in stacked rows and cards (title, media, trailing, meta, actions, hidden); inlineLabel shows the header beside the value when narrow; sortable enables header sorting.",
    type: "readonly CollectionColumn<Item>[]",
  },
  getKey: {
    defaultValue: "Required",
    description: "Stable React key for each record.",
    type: "(item: Item) => string",
  },
  getLink: {
    defaultValue: "Not set",
    description:
      "The record's page as a link element without children, such as a router Link. It wraps the title and covers the whole row or card. Return undefined for records without a page.",
    type: "(item: Item) => ReactElement | undefined",
  },
  items: {
    control: {
      initialValue: 4,
      kind: "range",
      label: "Records",
      max: 4,
      min: 0,
      step: 1,
    },
    defaultValue: "Required",
    description:
      "Records to show. An empty array renders an empty list; compose Empty around it for guidance.",
    type: "readonly Item[]",
  },
  label: {
    defaultValue: "Required",
    description: "Accessible name: the table caption or the list label.",
    type: "string",
  },
  labels: {
    defaultValue:
      '{ sortAscending: "sort ascending", sortDescending: "sort descending" }',
    description: "Localized sort button names, appended to the column header.",
    type: "{ sortAscending: string; sortDescending: string }",
  },
  layout: {
    control: {
      initialValue: "table" as "table" | "cards",
      kind: "select",
      label: "Layout",
      options: ["table", "cards"],
    },
    defaultValue: '"table"',
    description:
      "table: a table when the collection's own width is at least 42rem, stacked rows when narrower. cards: a multi-column list of cards for records with a face.",
    type: '"table" | "cards"',
  },
  linked: {
    control: {
      initialValue: true as boolean,
      kind: "boolean",
      label: "Linked rows",
    },
    defaultValue: "Demo",
    description: "Demo control for getLink.",
    type: "demo",
  },
  onSortChange: {
    defaultValue: "Not set",
    description:
      "Enables sorting on sortable columns. Collection does not sort: sort items yourself (or on the server) from the reported sort.",
    type: "(sort: CollectionSort) => void",
  },
  sort: {
    defaultValue: "Not set",
    description: "The active sort shown in headers with aria-sort.",
    type: '{ id: string; direction: "asc" | "desc" }',
  },
} satisfies Record<string, PropDefinition>;

export const getCollectionDefaults = () =>
  getPlaygroundDefaults(collectionProps);
export type CollectionPlaygroundValues = ReturnType<
  typeof getCollectionDefaults
>;

export const getCollectionCode = (values: CollectionPlaygroundValues) => {
  const layout =
    values.layout === "table" ? "" : `\n      layout="${values.layout}"`;
  const link = values.linked
    ? // eslint-disable-next-line no-template-curly-in-string -- generated source keeps a literal template
      "\n      getLink={(payment) => <a href={`/payments/${payment.id}`} />}"
    : "";
  return `"use client";

import { useState } from "react";

import { Collection } from "@/components/ui/collection";
import type { CollectionColumn, CollectionSort } from "@/components/ui/collection";

const payments = ${JSON.stringify(collectionPayments.slice(0, values.items), null, 2)};

type Payment = (typeof payments)[number];

const columns: CollectionColumn<Payment>[] = [
  { id: "buyer", header: "Buyer", cell: (payment) => payment.buyer },
  { id: "method", header: "Method", cell: (payment) => payment.method },
  { id: "status", header: "Status", cell: (payment) => payment.status },
  {
    id: "amount",
    header: "Amount",
    align: "end",
    sortable: true,
    cell: (payment) => \`$\${payment.amount.toFixed(2)}\`,
  },
];

export const CollectionDemo = () => {
  const [sort, setSort] = useState<CollectionSort>({ id: "amount", direction: "desc" });
  const sorted = [...payments].sort((a, b) =>
    sort.direction === "asc" ? a.amount - b.amount : b.amount - a.amount
  );
  return (
    <Collection
      label="Payments"
      items={sorted}
      columns={columns}
      getKey={(payment) => payment.id}${link}${layout}
      sort={sort}
      onSortChange={setSort}
    />
  );
};`;
};
