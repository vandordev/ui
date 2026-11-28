import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";

export const chartTrend = Array.from({ length: 14 }, (_, index) => ({
  label: `${index + 1} Nov`,
  value: (2 + ((index * 7) % 5)) * 1400,
}));

export const chartMethods = [
  { key: "qris", label: "QRIS", value: 612 },
  { key: "va", label: "Virtual account", value: 401 },
  { key: "card", label: "Card", value: 238 },
  { key: "other", label: "Other", value: 77 },
];

export const chartProps = {
  className: {
    defaultValue: "Not set",
    description: "Classes on the figure root.",
    type: "string",
  },
  color: {
    defaultValue: "var(--primary)",
    description:
      "AreaTrend mark color; BarPoint and StackSeries carry their own color. Pair a semantic color with its label, never color alone.",
    type: "string",
  },
  data: {
    defaultValue: "Required",
    description:
      "TrendPoint[] for AreaTrend; BarPoint[] (key, label, value, color?) for BarList and Donut; one row per label with a value per series key for StackedColumns.",
    type: "readonly TrendPoint[] | readonly BarPoint[] | rows",
  },
  fill: {
    control: {
      initialValue: true as boolean,
      kind: "boolean",
      label: "Area fill",
    },
    defaultValue: "true",
    description: "AreaTrend: fills under the line with a soft gradient.",
    type: "boolean",
  },
  formatValue: {
    defaultValue: "Required",
    description:
      "Exact value text for tooltips and the accessible data table. formatTick or formatLabel give compact axis or gutter text.",
    type: "(value: number) => string",
  },
  kind: {
    control: {
      initialValue: "area" as "area" | "bars" | "donut",
      kind: "select",
      label: "Chart",
      options: ["area", "bars", "donut"],
    },
    defaultValue: "Demo",
    description: "Demo: which chart component to preview.",
    type: "demo",
  },
  label: {
    defaultValue: "Required",
    description:
      "Accessible name of the figure and caption of its visually hidden data table.",
    type: "string",
  },
} satisfies Record<string, PropDefinition>;

export const getChartDefaults = () => getPlaygroundDefaults(chartProps);
export type ChartPlaygroundValues = ReturnType<typeof getChartDefaults>;

const format =
  // eslint-disable-next-line no-template-curly-in-string -- generated source keeps a literal template
  'const formatUsd = (value: number) =>\n  `$${new Intl.NumberFormat("en-US").format(value)}`;';

export const getChartCode = (values: ChartPlaygroundValues) => {
  if (values.kind === "bars" || values.kind === "donut") {
    const component = values.kind === "bars" ? "BarList" : "Donut";
    const center =
      values.kind === "donut"
        ? '\n    center={{ value: "1,328", caption: "payments" }}'
        : "";
    return `import { ${component} } from "@/components/ui/chart";

const methods = ${JSON.stringify(chartMethods, null, 2)};

export const ChartDemo = () => (
  <${component}
    data={methods}
    label="Payments by method"
    formatValue={(value) => value.toLocaleString("en-US")}${center}
  />
);`;
  }
  const fill = values.fill ? "" : "\n    fill={false}";
  return `import { AreaTrend } from "@/components/ui/chart";

${format}

const data = ${JSON.stringify(chartTrend, null, 2)};

export const ChartDemo = () => (
  <AreaTrend data={data} label="Daily revenue" formatValue={formatUsd}${fill} />
);`;
};
