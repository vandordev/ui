"use client";

import { ComponentPlayground } from "@/components/component-playground";
import {
  chartMethods,
  chartProps,
  chartTrend,
  getChartCode,
  getChartDefaults,
} from "@/lib/chart-playground";
import type { ChartPlaygroundValues } from "@/lib/chart-playground";
import { AreaTrend, BarList, Donut } from "@/registry/new-york/chart";

const formatUsd = (value: number) =>
  `$${new Intl.NumberFormat("en-US").format(value)}`;
const formatCount = (value: number) => value.toLocaleString("en-US");

export const ChartPreview = ({ values }: { values: ChartPlaygroundValues }) => {
  if (values.kind === "bars") {
    return (
      <BarList
        className="w-full"
        data={chartMethods}
        label="Payments by method"
        formatValue={formatCount}
      />
    );
  }
  if (values.kind === "donut") {
    return (
      <Donut
        className="w-full max-w-sm"
        data={chartMethods}
        label="Payments by method"
        formatValue={formatCount}
        center={{ caption: "payments", value: "1,328" }}
      />
    );
  }
  return (
    <AreaTrend
      className="w-full"
      data={chartTrend}
      label="Daily revenue"
      formatValue={formatUsd}
      fill={values.fill}
    />
  );
};

export const ChartPlayground = () => (
  <ComponentPlayground
    title="Chart"
    definitions={chartProps}
    initialValues={getChartDefaults()}
    getCode={getChartCode}
    renderPreview={(values) => <ChartPreview values={values} />}
  />
);
