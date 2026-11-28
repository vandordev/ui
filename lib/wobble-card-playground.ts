import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";

export const wobbleCardProps = {
  children: {
    control: { initialValue: "Payments", kind: "text", label: "Title" },
    defaultValue: "Required",
    description:
      "Card content. Give text relative positioning to sit above decorative art.",
    type: "ReactNode",
  },
  className: {
    defaultValue: "Not set",
    description:
      "Classes on the inner content wrapper, which moves with the pointer.",
    type: "string",
  },
  containerClassName: {
    defaultValue: "Not set",
    description:
      "Classes on the outer section, for example min-h-56 or grid column spans.",
    type: "string",
  },
} satisfies Record<string, PropDefinition>;

export const getWobbleCardDefaults = () =>
  getPlaygroundDefaults(wobbleCardProps);
export type WobbleCardPlaygroundValues = ReturnType<
  typeof getWobbleCardDefaults
>;

export const getWobbleCardCode = (values: WobbleCardPlaygroundValues) =>
  `import { WobbleCard } from "@/components/ui/wobble-card";

export const WobbleCardDemo = () => (
  <WobbleCard containerClassName="min-h-56 w-full max-w-md">
    <h2 className="relative text-2xl font-semibold">{${JSON.stringify(values.children)}}</h2>
  </WobbleCard>
);`;
