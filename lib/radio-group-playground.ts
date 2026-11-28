import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";

export const radioGroupOptions = [
  { label: "Bank transfer", value: "bank" },
  { label: "QRIS", value: "qris" },
  { label: "Credit card", value: "card" },
] as const;

export const radioGroupProps = {
  animated: {
    control: {
      initialValue: true as boolean,
      kind: "boolean",
      label: "Animated",
    },
    defaultValue: "true",
    description:
      "RadioGroupItem: fades and scales the dot over 120 ms. Reduced-motion preferences make it immediate.",
    type: "boolean",
  },
  className: {
    defaultValue: "Not set",
    description:
      "RadioGroup and RadioGroupItem: classes merged with the defaults, optionally derived from Base UI state.",
    type: "string | ((state) => string)",
  },
  defaultValue: {
    control: {
      initialValue: "qris",
      kind: "select",
      label: "Initial value",
      options: radioGroupOptions.map((option) => option.value),
    },
    defaultValue: "Not set",
    description:
      "RadioGroup: initial uncontrolled value. Use value with onValueChange for controlled state.",
    type: "Value",
  },
  disabled: {
    control: {
      initialValue: false as boolean,
      kind: "boolean",
      label: "Disabled",
    },
    defaultValue: "false",
    description: "RadioGroup or RadioGroupItem: prevents selection.",
    type: "boolean",
  },
  name: {
    defaultValue: "Not set",
    description: "RadioGroup: name of the submitted form field.",
    type: "string",
  },
  onValueChange: {
    defaultValue: "Not set",
    description: "RadioGroup: called with the newly selected value.",
    type: "(value: Value, details) => void",
  },
  readOnly: {
    control: {
      initialValue: false as boolean,
      kind: "boolean",
      label: "Read only",
    },
    defaultValue: "false",
    description: "RadioGroup: keeps focus and submission but blocks changes.",
    type: "boolean",
  },
  value: {
    defaultValue: "Not set",
    description:
      "RadioGroup: controlled value. RadioGroupItem: required item value.",
    type: "Value",
  },
} satisfies Record<string, PropDefinition>;

export const getRadioGroupDefaults = () =>
  getPlaygroundDefaults(radioGroupProps);
export type RadioGroupPlaygroundValues = ReturnType<
  typeof getRadioGroupDefaults
>;

export const getRadioGroupCode = (values: RadioGroupPlaygroundValues) => {
  const root = [
    `aria-label="Payment method"`,
    `defaultValue=${JSON.stringify(values.defaultValue)}`,
    values.disabled ? "disabled" : "",
    values.readOnly ? "readOnly" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const animated = values.animated ? "" : " animated={false}";
  const items = radioGroupOptions
    .map(
      (option) =>
        `      <label className="flex items-center gap-3 text-sm">\n        <RadioGroupItem value="${option.value}"${animated} />\n        ${option.label}\n      </label>`
    )
    .join("\n");
  return `"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export const RadioGroupDemo = () => (
  <RadioGroup ${root}>
${items}
  </RadioGroup>
);`;
};
