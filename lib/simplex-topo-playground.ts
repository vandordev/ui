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
import type { SimplexTopoProps } from "@/registry/new-york/simplex-topo";

export const simplexTopoProps = {
  children: {
    defaultValue: "Not set",
    description: "Foreground content rendered above the WebGL contour layer.",
    type: "ReactNode",
  },
  className: {
    defaultValue: "Not set",
    description: "Merged classes on the outer container div.",
    type: "string",
  },
  interactive: interactivePropDefinition,
  lineColor: {
    control: {
      fallbackHex: getMonochromeFallbackHex("mid"),
      initialValue: "auto" as string,
      kind: "color",
      label: "Line color",
    },
    defaultValue: "var(--muted-foreground)",
    description:
      "Optional CSS color override for contour strokes. Defaults to the monochrome muted-foreground token.",
    type: "string",
  },
  lineWidth: {
    control: {
      initialValue: 1.2 as number,
      kind: "range",
      label: "Line width",
      max: 2.5,
      min: 0.8,
      step: 0.1,
    },
    defaultValue: "1.2",
    description: "Anti-aliased contour line thickness in pixels.",
    type: "number",
  },
  lines: {
    control: {
      initialValue: 7.5 as number,
      kind: "range",
      label: "Contour rings",
      max: 14,
      min: 4,
      step: 0.5,
    },
    defaultValue: "7.5",
    description: "Number of topographic elevation contour bands.",
    type: "number",
  },
  opacity: {
    control: {
      initialValue: 0.28 as number,
      kind: "range",
      label: "Opacity",
      max: 0.6,
      min: 0.1,
      step: 0.02,
    },
    defaultValue: "0.28",
    description: "Contour stroke opacity from 0 to 1.",
    type: "number",
  },
  position: {
    defaultValue: '"absolute"',
    description:
      'Canvas positioning within the wrapper ("absolute") or pinned to the viewport ("fixed").',
    type: '"absolute" | "fixed"',
  },
  scale: {
    control: {
      initialValue: 1.15 as number,
      kind: "range",
      label: "Scale",
      max: 2.2,
      min: 0.6,
      step: 0.05,
    },
    defaultValue: "1.15",
    description: "Spatial zoom of the 3D Simplex contour field.",
    type: "number",
  },
  speed: {
    control: {
      initialValue: 0.05 as number,
      kind: "range",
      label: "Speed",
      max: 0.2,
      min: 0.01,
      step: 0.01,
    },
    defaultValue: "0.05",
    description: "Terrain animation drift speed.",
    type: "number",
  },
  surface: surfacePropDefinition,
} satisfies Record<string, PropDefinition>;

export const SIMPLEX_TOPO_SUBTITLE =
  "GPU 3D Simplex elevation contours tuned to monochrome theme tokens.";

export const simplexTopoPlaygroundDefinitions = {
  ...simplexTopoProps,
  heading: createHeadingPropDefinition(
    "Simplex Contours",
    "Demo heading rendered inside children, not a SimplexTopo prop."
  ),
} satisfies Record<string, PropDefinition>;

export const getSimplexTopoDefaults = () =>
  getPlaygroundDefaults(simplexTopoPlaygroundDefinitions);
export type SimplexTopoPlaygroundValues = ReturnType<
  typeof getSimplexTopoDefaults
>;

export const getSimplexTopoPreviewProps = (
  values: SimplexTopoPlaygroundValues
): SimplexTopoProps => ({
  interactive: values.interactive,
  lineColor: resolveColorOverride(values.lineColor),
  lineWidth: values.lineWidth,
  lines: values.lines,
  opacity: values.opacity,
  position: "absolute",
  scale: values.scale,
  speed: values.speed,
  surface: values.surface,
});

export const getSimplexTopoCode = (values: SimplexTopoPlaygroundValues) =>
  buildBackgroundPlaygroundCode({
    componentName: "SimplexTopo",
    defaultProps: getPlaygroundDefaults(simplexTopoProps),
    heading: values.heading,
    importPath: "@/components/ui/simplex-topo",
    props: {
      interactive: values.interactive,
      lineColor: values.lineColor,
      lineWidth: values.lineWidth,
      lines: values.lines,
      opacity: values.opacity,
      scale: values.scale,
      speed: values.speed,
      surface: values.surface,
    },
    subtitle: SIMPLEX_TOPO_SUBTITLE,
  });
