import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { FilterBar } from "./filter-bar";

const statuses = [
  { label: "Succeeded", value: "succeeded" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
];
const methods = [
  { label: "Bank transfer", value: "bank_transfer" },
  { label: "QRIS", value: "qris" },
  { label: "Card", value: "card" },
];
const sorts = [
  { label: "Newest", value: "created:desc" },
  { label: "Oldest", value: "created:asc" },
  { label: "Largest amount", value: "amount:desc" },
];
const labels = {
  all: "All",
  change: (field: string) => `Change ${field.toLowerCase()} filter`,
  clear: "Clear",
  filter: "Filter",
  filters: "Filters and sort",
  remove: (field: string) => `Remove ${field.toLowerCase()} filter`,
  sort: "Sort",
};

const Preview = ({
  initial = {},
  withSort = true,
}: {
  initial?: { q?: string; status?: string; method?: string };
  withSort?: boolean;
}) => {
  const [q, setQ] = useState(initial.q ?? "");
  const [status, setStatus] = useState(initial.status ?? "");
  const [method, setMethod] = useState(initial.method ?? "");
  const [sort, setSort] = useState("created:desc");
  return (
    <div className="flex flex-col gap-4">
      <FilterBar
        search={{ onChange: setQ, placeholder: "Search payments…", value: q }}
        filters={[
          {
            id: "status",
            label: "Status",
            onChange: setStatus,
            options: statuses,
            value: status,
          },
          {
            id: "method",
            label: "Method",
            onChange: setMethod,
            options: methods,
            value: method,
          },
        ]}
        sort={
          withSort
            ? { onChange: setSort, options: sorts, value: sort }
            : undefined
        }
        onClear={() => {
          setQ("");
          setStatus("");
          setMethod("");
        }}
        labels={labels}
      />
      <p role="status" className="text-xs text-muted-foreground">
        q="{q}" status="{status}" method="{method}" sort="{sort}"
      </p>
    </div>
  );
};

const meta = {
  component: FilterBar,
  parameters: { layout: "padded" },
  render: () => <Preview />,
  title: "Vandor UI/Filter Bar",
} satisfies Meta<typeof FilterBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Active filters become chips: the label part changes the value, × removes it. */
export const Active: Story = {
  render: () => (
    <Preview initial={{ method: "qris", q: "budi", status: "succeeded" }} />
  ),
};
/** Without a supported sort the bar shows no sort control. */
export const WithoutSort: Story = {
  render: () => <Preview withSort={false} />,
};
/** Under 36rem of its own width, filters and sort move into a drawer; chips stay. */
export const Narrow: Story = {
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
  render: () => <Preview initial={{ status: "pending" }} />,
};
