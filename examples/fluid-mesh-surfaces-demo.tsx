import { FluidMesh } from "@/registry/new-york/fluid-mesh";

export const FluidMeshSurfacesDemo = () => (
  <div className="grid w-full gap-4 md:grid-cols-2">
    <FluidMesh
      surface="light"
      intensity={0.85}
      className="min-h-52 rounded-xl border border-border"
    >
      <div className="flex min-h-52 flex-col justify-end p-6">
        <h4 className="text-base font-semibold">Light surface</h4>
        <p className="mt-1 text-sm opacity-75">
          Soft silver and graphite silk folds over a light neutral ground.
        </p>
      </div>
    </FluidMesh>
    <FluidMesh
      surface="dark"
      intensity={0.85}
      className="min-h-52 rounded-xl border border-border"
    >
      <div className="flex min-h-52 flex-col justify-end p-6">
        <h4 className="text-base font-semibold">Dark surface</h4>
        <p className="mt-1 text-sm opacity-75">
          Deep charcoal bands with subtle monochrome ridges on dark ground.
        </p>
      </div>
    </FluidMesh>
  </div>
);
