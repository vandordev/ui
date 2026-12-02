import { FluidMesh } from "@/registry/new-york/fluid-mesh";

export const FluidMeshDemo = () => (
  <FluidMesh className="min-h-64 w-full rounded-xl border border-border">
    <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
      <h3 className="text-xl font-semibold tracking-tight">
        Monochrome Aurora
      </h3>
      <p className="mt-2 max-w-md text-sm opacity-75">
        Domain-warped 3D Simplex silk folds rendered with screen-space
        dithering.
      </p>
    </div>
  </FluidMesh>
);
