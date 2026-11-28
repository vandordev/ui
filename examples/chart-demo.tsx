"use client";

import { Donut, StackedColumns } from "@/registry/new-york/chart";

const days = Array.from({ length: 7 }, (_, index) => ({
  failed: (index * 3) % 5,
  label: `${index + 1} Nov`,
  succeeded: 20 + ((index * 7) % 11),
}));

export const ChartDemo = () => (
  <div className="grid w-full gap-8 md:grid-cols-2">
    <StackedColumns
      data={days}
      label="Daily transactions"
      series={[
        { color: "var(--success)", key: "succeeded", label: "Succeeded" },
        { color: "var(--destructive)", key: "failed", label: "Failed" },
      ]}
      formatValue={(value) => value.toLocaleString("en-US")}
    />
    <Donut
      data={[
        { key: "qris", label: "QRIS", value: 612 },
        { key: "va", label: "Virtual account", value: 401 },
        { key: "card", label: "Card", value: 238 },
        { key: "other", label: "Other", value: 77 },
      ]}
      label="Share of payments by method"
      formatValue={(value) => value.toLocaleString("en-US")}
      center={{ caption: "payments", value: "1,328" }}
    />
  </div>
);
