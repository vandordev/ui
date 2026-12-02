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
import type { FluidMeshProps } from "@/registry/new-york/fluid-mesh";

export const fluidMeshProps = {
  baseColor: {
    control: {
      fallbackHex: getMonochromeFallbackHex("background"),
      initialValue: "auto" as string,
      kind: "color",
      label: "Base color",
    },
    defaultValue: "var(--background)",
    description:
      "Optional CSS color override for the base surface tone. Defaults to the monochrome background token.",
    type: "string",
  },
  children: {
    defaultValue: "Not set",
    description: "Foreground content rendered above the WebGL fluid mesh.",
    type: "ReactNode",
  },
  className: {
    defaultValue: "Not set",
    description: "Merged classes on the outer container div.",
    type: "string",
  },
  intensity: {
    control: {
      initialValue: 0.75 as number,
      kind: "range",
      label: "Intensity",
      max: 1,
      min: 0.25,
      step: 0.05,
    },
    defaultValue: "0.75",
    description: "Blend strength across the domain-warped monochrome folds.",
    type: "number",
  },
  interactive: interactivePropDefinition,
  primaryColor: {
    control: {
      fallbackHex: getMonochromeFallbackHex("mid"),
      initialValue: "auto" as string,
      kind: "color",
      label: "Highlight color",
    },
    defaultValue: "var(--muted-foreground)",
    description:
      "Optional CSS color override for ridge highlights. Defaults to the monochrome muted-foreground token.",
    type: "string",
  },
  scale: {
    control: {
      initialValue: 1.3 as number,
      kind: "range",
      label: "Scale",
      max: 2.4,
      min: 0.7,
      step: 0.05,
    },
    defaultValue: "1.3",
    description: "Spatial frequency of the warped noise folds.",
    type: "number",
  },
  secondaryColor: {
    control: {
      fallbackHex: getMonochromeFallbackHex("border"),
      initialValue: "auto" as string,
      kind: "color",
      label: "Fold color",
    },
    defaultValue: "var(--border)",
    description:
      "Optional CSS color override for mid-tone folds. Defaults to the monochrome border token.",
    type: "string",
  },
  speed: {
    control: {
      initialValue: 0.08 as number,
      kind: "range",
      label: "Speed",
      max: 0.25,
      min: 0.02,
      step: 0.01,
    },
    defaultValue: "0.08",
    description: "Animation drift speed multiplier.",
    type: "number",
  },
  surface: surfacePropDefinition,
} satisfies Record<string, PropDefinition>;

export const FLUID_MESH_SUBTITLE =
  "Domain-warped Simplex silk folds with screen-space dithering.";

export const fluidMeshPlaygroundDefinitions = {
  ...fluidMeshProps,
  heading: createHeadingPropDefinition(
    "Fluid Mesh Aurora",
    "Demo heading rendered inside children, not a FluidMesh prop."
  ),
} satisfies Record<string, PropDefinition>;

export const getFluidMeshDefaults = () =>
  getPlaygroundDefaults(fluidMeshPlaygroundDefinitions);
export type FluidMeshPlaygroundValues = ReturnType<typeof getFluidMeshDefaults>;

export const getFluidMeshPreviewProps = (
  values: FluidMeshPlaygroundValues
): FluidMeshProps => ({
  baseColor: resolveColorOverride(values.baseColor),
  intensity: values.intensity,
  interactive: values.interactive,
  primaryColor: resolveColorOverride(values.primaryColor),
  scale: values.scale,
  secondaryColor: resolveColorOverride(values.secondaryColor),
  speed: values.speed,
  surface: values.surface,
});

export const getFluidMeshCode = (values: FluidMeshPlaygroundValues) =>
  buildBackgroundPlaygroundCode({
    componentName: "FluidMesh",
    defaultProps: getPlaygroundDefaults(fluidMeshProps),
    heading: values.heading,
    importPath: "@/components/ui/fluid-mesh",
    props: {
      baseColor: values.baseColor,
      intensity: values.intensity,
      interactive: values.interactive,
      primaryColor: values.primaryColor,
      scale: values.scale,
      secondaryColor: values.secondaryColor,
      speed: values.speed,
      surface: values.surface,
    },
    subtitle: FLUID_MESH_SUBTITLE,
  });
