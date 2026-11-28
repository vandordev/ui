import type { Meta, StoryObj } from "@storybook/react";

import { AreaTrend, BarList, Donut, StackedColumns } from "./chart";

const days = Array.from({ length: 30 }, (_, i) => ({
  label: `${i + 1} Nov`,
  value: (2 + ((i * 7) % 5)) * 1400,
}));
const usd = (value: number) =>
  `$${new Intl.NumberFormat("en-US").format(value)}`;
const compact = new Intl.NumberFormat("en-US", { notation: "compact" }).format;

const meta = {
  parameters: { layout: "padded" },
  title: "Vandor UI/Chart",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Area: Story = {
  render: () => (
    <AreaTrend
      data={days}
      label="Daily revenue"
      formatValue={usd}
      formatTick={compact}
    />
  ),
};

export const Line: Story = {
  render: () => (
    <AreaTrend
      data={days}
      label="Payment value"
      formatValue={usd}
      formatTick={compact}
      fill={false}
    />
  ),
};

export const Bars: Story = {
  render: () => (
    <BarList
      label="Payments by status"
      formatValue={String}
      data={[
        {
          color: "var(--success)",
          key: "succeeded",
          label: "Succeeded",
          value: 1284,
        },
        {
          color: "var(--warning)",
          key: "awaiting",
          label: "Needs confirmation",
          value: 3,
        },
        {
          color: "var(--destructive)",
          key: "failed",
          label: "Failed",
          value: 58,
        },
      ]}
    />
  ),
};

export const DonutShare: Story = {
  render: () => (
    <Donut
      label="Share of payments by method"
      formatValue={String}
      center={{ caption: "payments", value: "1,328" }}
      data={[
        { key: "qris", label: "QRIS", value: 612 },
        { key: "va", label: "Virtual account", value: 388 },
        { key: "card", label: "Card", value: 204 },
        { key: "other", label: "Other", value: 124 },
      ]}
    />
  ),
};

export const Stacked: Story = {
  render: () => (
    <StackedColumns
      label="Daily transactions"
      formatValue={String}
      series={[
        { color: "var(--success)", key: "succeeded", label: "Succeeded" },
        { color: "var(--destructive)", key: "failed", label: "Failed" },
      ]}
      data={Array.from({ length: 30 }, (_, i) => ({
        failed: 1 + ((i * 3) % 4),
        label: `${i + 1} Nov`,
        succeeded: 30 + ((i * 7) % 5) * 9,
      }))}
    />
  ),
};
