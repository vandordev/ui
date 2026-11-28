import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";
import type { CopyableIdProps } from "@/registry/new-york/copyable-id";

export const copyableIdProps = {
  display: {
    control: { initialValue: "", kind: "text", label: "Display text" },
    defaultValue: "value",
    description:
      "Text shown instead of value, for example a masked account number. The copied text is always value.",
    type: "string",
  },
  label: {
    control: { initialValue: "payment ID", kind: "text", label: "Label" },
    defaultValue: "Required",
    description:
      'Names what is copied. The button is named "Copy {label}" and announces "{label} copied".',
    type: "string",
  },
  labels: {
    defaultValue: "English",
    description:
      "Localized accessible names: { copy?: (label) => string; copied?: (label) => string }.",
    type: "CopyLabels",
  },
  truncate: {
    control: {
      initialValue: "middle" as "middle" | "none",
      kind: "select",
      label: "Truncate",
      options: ["none", "middle"],
    },
    defaultValue: '"none"',
    description:
      "middle keeps the first 10 and last 6 characters of text longer than 20; none wraps anywhere. The full value is in the title tooltip.",
    type: '"middle" | "none"',
  },
  value: {
    control: {
      initialValue: "pay_01HZX9KQ3M7V2T8R4N6P",
      kind: "text",
      label: "Value",
    },
    defaultValue: "Required",
    description: "The identifier copied to the clipboard.",
    type: "string",
  },
} satisfies Record<string, PropDefinition>;

export const getCopyableIdDefaults = () =>
  getPlaygroundDefaults(copyableIdProps);
export type CopyableIdPlaygroundValues = ReturnType<
  typeof getCopyableIdDefaults
>;

export const getCopyableIdPreviewProps = (values: CopyableIdPlaygroundValues) =>
  ({
    display: values.display || undefined,
    label: values.label.trim() || "ID",
    truncate: values.truncate,
    value: values.value,
  }) satisfies CopyableIdProps;

export const getCopyableIdCode = (values: CopyableIdPlaygroundValues) => {
  const props = getCopyableIdPreviewProps(values);
  const display = props.display
    ? ` display=${JSON.stringify(props.display)}`
    : "";
  const truncate =
    props.truncate === "none" ? "" : ` truncate="${props.truncate}"`;
  return `import { CopyableId } from "@/components/ui/copyable-id";

export const CopyableIdDemo = () => (
  <CopyableId value=${JSON.stringify(props.value)} label=${JSON.stringify(props.label)}${truncate}${display} />
);`;
};
