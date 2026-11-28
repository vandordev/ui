import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";
import type { DisplayHeadingProps } from "@/registry/new-york/display-heading";

export const displayHeadingProps = {
  as: {
    control: {
      initialValue: "h1" as "h1" | "h2",
      kind: "select",
      label: "Element",
      options: ["h1", "h2"],
    },
    defaultValue: '"h1"',
    description:
      "Heading level. Use h2 when the page already has an h1; the visual size does not change.",
    type: '"h1" | "h2"',
  },
  children: {
    control: {
      initialValue: "Sign in to your workspace",
      kind: "text",
      label: "Text",
    },
    defaultValue: "Required",
    description:
      "Heading content. Long words wrap instead of overflowing narrow screens.",
    type: "ReactNode",
  },
  className: {
    defaultValue: "Not set",
    description:
      "Classes merged with the defaults, for example a smaller text size. Keep display text at 18px or larger.",
    type: "string",
  },
} satisfies Record<string, PropDefinition>;

export const getDisplayHeadingDefaults = () =>
  getPlaygroundDefaults(displayHeadingProps);
export type DisplayHeadingPlaygroundValues = ReturnType<
  typeof getDisplayHeadingDefaults
>;

export const getDisplayHeadingPreviewProps = (
  values: DisplayHeadingPlaygroundValues
) =>
  ({ as: values.as, children: values.children }) satisfies DisplayHeadingProps;

export const getDisplayHeadingCode = (
  values: DisplayHeadingPlaygroundValues
) => {
  const as = values.as === "h1" ? "" : ` as="${values.as}"`;
  return `import { DisplayHeading } from "@/components/ui/display-heading";

export const DisplayHeadingDemo = () => (
  <DisplayHeading${as}>{${JSON.stringify(values.children)}}</DisplayHeading>
);`;
};
