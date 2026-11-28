"use client";

import { useState } from "react";

import { ComponentPlayground } from "@/components/component-playground";
import {
  collectionPayments,
  collectionProps,
  getCollectionCode,
  getCollectionDefaults,
} from "@/lib/collection-playground";
import type {
  CollectionPlaygroundPayment,
  CollectionPlaygroundValues,
} from "@/lib/collection-playground";
import { Collection } from "@/registry/new-york/collection";
import type {
  CollectionColumn,
  CollectionSort,
} from "@/registry/new-york/collection";

const columns: CollectionColumn<CollectionPlaygroundPayment>[] = [
  { cell: (payment) => payment.buyer, header: "Buyer", id: "buyer" },
  { cell: (payment) => payment.method, header: "Method", id: "method" },
  { cell: (payment) => payment.status, header: "Status", id: "status" },
  {
    align: "end",
    cell: (payment) => `$${payment.amount.toFixed(2)}`,
    header: "Amount",
    id: "amount",
    sortable: true,
  },
];

export const CollectionPreview = ({
  values,
}: {
  values: CollectionPlaygroundValues;
}) => {
  const [sort, setSort] = useState<CollectionSort>({
    direction: "desc",
    id: "amount",
  });
  const items = collectionPayments
    .slice(0, values.items)
    .toSorted((a, b) =>
      sort.direction === "asc" ? a.amount - b.amount : b.amount - a.amount
    );
  return (
    <Collection
      className="w-full"
      label="Payments"
      items={items}
      columns={columns}
      getKey={(payment) => payment.id}
      getLink={
        values.linked
          ? // eslint-disable-next-line jsx-a11y/anchor-has-content -- Collection fills the link with the row title
            (payment) => <a href={`#${payment.id}`} />
          : undefined
      }
      layout={values.layout}
      sort={sort}
      onSortChange={setSort}
    />
  );
};

export const CollectionPlayground = () => (
  <ComponentPlayground
    title="Collection"
    definitions={collectionProps}
    initialValues={getCollectionDefaults()}
    getCode={getCollectionCode}
    renderPreview={(values) => <CollectionPreview values={values} />}
    hint="Sort by Amount from the header. The table switches to stacked rows when the preview is narrower than 42rem; sorting is transient and not part of the code."
  />
);
