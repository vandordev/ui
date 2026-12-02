import {
  buildBackgroundPlaygroundCode,
  createHeadingPropDefinition,
  getMonochromeFallbackHex,
  interactivePropDefinition,
  resolveColorOverride,
  surfacePropDefinition,
} from "@/lib/motion-background-playground";
import { getPlaygroundDefaults } from "@/lib/playground";
import type { PropDefinition } from "@/lib/playground";
import type { DotMatrixProps } from "@/registry/new-york/dot-matrix";

export const dotMatrixProps = {
  baseColor: {
    control: {
      fallbackHex: getMonochromeFallbackHex("border"),
      initialValue: "auto" as string,
      kind: "color",
      label: "Base dot color",
    },
    defaultValue: "var(--border)",
    description:
      "Optional CSS color override for resting grid dots. Defaults to the monochrome border token.",
    type: "string",
  },
  children: {
    defaultValue: "Not set",
    description: "Foreground content rendered above the dot matrix canvas.",
    type: "ReactNode",
  },
  className: {
    defaultValue: "Not set",
    description: "Merged classes on the outer container div.",
    type: "string",
  },
  dotScale: {
    control: {
      initialValue: 0.34 as number,
      kind: "range",
      label: "Dot scale",
      max: 0.65,
      min: 0.18,
      step: 0.02,
    },
    defaultValue: "0.34",
    description: "Maximum dot radius fraction relative to half-cell size.",
    type: "number",
  },
  interactive: {
    ...interactivePropDefinition,
    control: {
      initialValue: true as boolean,
      kind: "boolean",
      label: "Cursor pulse",
    },
  },
  pulseColor: {
    control: {
      fallbackHex: getMonochromeFallbackHex("foreground"),
      initialValue: "auto" as string,
      kind: "color",
      label: "Pulse dot color",
    },
    defaultValue: "var(--foreground)",
    description:
      "Optional CSS color override for crest and pulse dots. Defaults to the monochrome foreground token.",
    type: "string",
  },
  spacing: {
    control: {
      initialValue: 26 as number,
      kind: "range",
      label: "Spacing (px)",
      max: 44,
      min: 16,
      step: 2,
    },
    defaultValue: "26",
    description: "Grid spacing between dot centers in CSS pixels.",
    type: "number",
  },
  speed: {
    control: {
      initialValue: 0.35 as number,
      kind: "range",
      label: "Speed",
      max: 1,
      min: 0.05,
      step: 0.05,
    },
    defaultValue: "0.35",
    description: "Simplex wave modulation speed.",
    type: "number",
  },
  surface: surfacePropDefinition,
} satisfies Record<string, PropDefinition>;

export const DOT_MATRIX_SUBTITLE =
  "Anti-aliased SDF dot grid modulated by Simplex waves and cursor proximity.";

export const dotMatrixPlaygroundDefinitions = {
  ...dotMatrixProps,
  heading: createHeadingPropDefinition(
    "Dot Matrix Pulse",
    "Demo heading rendered inside children, not a DotMatrix prop."
  ),
} satisfies Record<string, PropDefinition>;

export const getDotMatrixDefaults = () =>
  getPlaygroundDefaults(dotMatrixPlaygroundDefinitions);
export type DotMatrixPlaygroundValues = ReturnType<typeof getDotMatrixDefaults>;

export const getDotMatrixPreviewProps = (
  values: DotMatrixPlaygroundValues
): DotMatrixProps => ({
  baseColor: resolveColorOverride(values.baseColor),
  dotScale: values.dotScale,
  interactive: values.interactive,
  pulseColor: resolveColorOverride(values.pulseColor),
  spacing: values.spacing,
  speed: values.speed,
  surface: values.surface,
});

export const getDotMatrixCode = (values: DotMatrixPlaygroundValues) =>
  buildBackgroundPlaygroundCode({
    componentName: "DotMatrix",
    defaultProps: getPlaygroundDefaults(dotMatrixProps),
    heading: values.heading,
    importPath: "@/components/ui/dot-matrix",
    props: {
      baseColor: values.baseColor,
      dotScale: values.dotScale,
      interactive: values.interactive,
      pulseColor: values.pulseColor,
      spacing: values.spacing,
      speed: values.speed,
      surface: values.surface,
    },
    subtitle: DOT_MATRIX_SUBTITLE,
  });
