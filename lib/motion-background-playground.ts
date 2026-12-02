import type { PropDefinition } from "@/lib/playground";
import { MONOCHROME_SURFACES } from "@/registry/new-york/shader-surface";
import type { MotionSurface } from "@/registry/new-york/shader-surface";

export type MonochromeRole = keyof typeof MONOCHROME_SURFACES.light;

export const getMonochromeFallbackHex = (
  role: MonochromeRole
): { light: string; dark: string } => ({
  dark: MONOCHROME_SURFACES.dark[role],
  light: MONOCHROME_SURFACES.light[role],
});

export const surfacePropDefinition = {
  control: {
    initialValue: "auto" as MotionSurface,
    kind: "select" as const,
    label: "Surface",
    options: ["auto", "light", "dark"] as const,
  },
  defaultValue: '"auto"',
  description:
    "Monochrome surface mode. auto follows the active site theme; light and dark lock monochrome ground and ink.",
  type: '"auto" | "light" | "dark"',
} satisfies PropDefinition;

export const interactivePropDefinition = {
  control: {
    initialValue: true as boolean,
    kind: "boolean" as const,
    label: "Pointer warp",
  },
  defaultValue: "true",
  description:
    "Enables damped pointer interaction across the shader field. Automatically inert under reduced motion.",
  type: "boolean",
} satisfies PropDefinition;

export const createHeadingPropDefinition = (
  initialValue: string,
  description: string
) =>
  ({
    control: {
      initialValue,
      kind: "text" as const,
      label: "Headline",
    },
    defaultValue: "Not set",
    description,
    type: "ReactNode (demo children)",
  }) satisfies PropDefinition;

export const resolveColorOverride = (value: string): string | undefined => {
  const trimmed = value.trim();
  return trimmed && trimmed !== "auto" ? trimmed : undefined;
};

export interface BackgroundCodeConfig {
  componentName: string;
  defaultProps: Record<string, boolean | number | string>;
  heading: string;
  importPath: string;
  props: Record<string, boolean | number | string>;
  subtitle: string;
}

export const buildBackgroundPlaygroundCode = ({
  componentName,
  defaultProps,
  heading,
  importPath,
  props,
  subtitle,
}: BackgroundCodeConfig): string => {
  const attributes: string[] = [];

  for (const [key, value] of Object.entries(props)) {
    if (value === defaultProps[key]) {
      continue;
    }
    if (typeof value === "string") {
      attributes.push(`${key}=${JSON.stringify(value)}`);
    } else {
      attributes.push(`${key}={${String(value)}}`);
    }
  }

  attributes.push(
    'className="min-h-72 w-full rounded-xl border border-border"'
  );

  const openingProps = attributes.map((attr) => `      ${attr}`).join("\n");
  const titleText = heading.trim();

  return `"use client";

import { ${componentName} } from ${JSON.stringify(importPath)};

export function Demo() {
  return (
    <${componentName}
${openingProps}
    >
      <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
        ${titleText ? `<h2 className="text-2xl font-semibold tracking-tight text-balance">{${JSON.stringify(titleText)}}</h2>` : ""}
        <p className="mt-2 max-w-md text-sm opacity-75">
          ${subtitle}
        </p>
      </div>
    </${componentName}>
  );
}`;
};
