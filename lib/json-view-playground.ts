import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";
import type { JsonViewProps } from "@/registry/new-york/json-view";

export const jsonViewSamples = {
  event: {
    data: {
      amount: 125_000,
      currency: "IDR",
      id: "pay_01HZX9",
      status: "paid",
    },
    type: "payment.succeeded",
  },
  invoice: {
    customer: { email: "ada@example.com", name: "Ada Lovelace" },
    id: "inv_2041",
    lines: Array.from({ length: 6 }, (_, index) => ({
      description: `Seat ${index + 1}`,
      quantity: 1,
      unitAmount: 99_000,
    })),
    status: "open",
  },
} as const;

export const jsonViewProps = {
  className: {
    defaultValue: "Not set",
    description: "Classes merged on the bordered container.",
    type: "string",
  },
  label: {
    control: { initialValue: "Webhook payload", kind: "text", label: "Label" },
    defaultValue: "Required",
    description:
      "Accessible name of the region and of its copy button. The copied text is the formatted JSON.",
    type: "string",
  },
  labels: {
    defaultValue: "English",
    description:
      'Localized text: { expand?: string; collapse?: string } plus the CopyButton labels. Defaults "Show all" and "Show less".',
    type: "CopyLabels & { expand?: string; collapse?: string }",
  },
  maxHeight: {
    control: {
      initialValue: 160,
      kind: "range",
      label: "Max height",
      max: 400,
      min: 80,
      step: 20,
    },
    defaultValue: "240",
    description:
      "Collapse past this height in px. Taller content shows a fade and a Show all toggle; shorter content shows neither.",
    type: "number",
  },
  sample: {
    control: {
      initialValue: "invoice" as keyof typeof jsonViewSamples,
      kind: "select",
      label: "Sample",
      options: Object.keys(jsonViewSamples),
    },
    defaultValue: "Demo only",
    description: "Demo payload, not a JsonView prop.",
    type: "demo",
  },
  value: {
    defaultValue: "Required",
    description:
      'Any JSON-serializable value, pretty-printed with two spaces. Circular or non-serializable input renders "—".',
    type: "unknown",
  },
} satisfies Record<string, PropDefinition>;

export const getJsonViewDefaults = () => getPlaygroundDefaults(jsonViewProps);
export type JsonViewPlaygroundValues = ReturnType<typeof getJsonViewDefaults>;

export const getJsonViewPreviewProps = (values: JsonViewPlaygroundValues) =>
  ({
    label: values.label.trim() || "JSON",
    maxHeight: values.maxHeight,
    value: jsonViewSamples[values.sample as keyof typeof jsonViewSamples],
  }) satisfies JsonViewProps;

export const getJsonViewCode = (values: JsonViewPlaygroundValues) => {
  const props = getJsonViewPreviewProps(values);
  const maxHeight =
    props.maxHeight === 240 ? "" : ` maxHeight={${props.maxHeight}}`;
  return `import { JsonView } from "@/components/ui/json-view";

const payload = ${JSON.stringify(props.value, null, 2)};

export const JsonViewDemo = () => (
  <JsonView value={payload} label=${JSON.stringify(props.label)}${maxHeight} />
);`;
};
