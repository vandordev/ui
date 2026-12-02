"use client";

import { ComponentPlayground } from "@/components/component-playground";
import { MotionBackgroundStage } from "@/components/motion-background-stage";
import {
  FLUID_MESH_SUBTITLE,
  fluidMeshPlaygroundDefinitions,
  getFluidMeshCode,
  getFluidMeshDefaults,
  getFluidMeshPreviewProps,
} from "@/lib/fluid-mesh-playground";
import type { FluidMeshPlaygroundValues } from "@/lib/fluid-mesh-playground";
import { FluidMesh } from "@/registry/new-york/fluid-mesh";

export const FluidMeshPreview = ({
  values,
}: {
  values: FluidMeshPlaygroundValues;
}) => (
  <FluidMesh className="min-h-72 w-full" {...getFluidMeshPreviewProps(values)}>
    <MotionBackgroundStage
      heading={values.heading}
      subtitle={FLUID_MESH_SUBTITLE}
    />
  </FluidMesh>
);

export const FluidMeshPlayground = () => (
  <ComponentPlayground
    title="FluidMesh"
    definitions={fluidMeshPlaygroundDefinitions}
    initialValues={getFluidMeshDefaults()}
    getCode={getFluidMeshCode}
    flushPreview
    renderPreview={(values) => <FluidMeshPreview values={values} />}
    hint="Adjust Scale and Intensity to shape the monochrome silk bands. Surface follows the site light or dark tokens by default. Reduced motion pauses animation at the initial frame."
  />
);
