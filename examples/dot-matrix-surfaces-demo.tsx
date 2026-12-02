import { DotMatrix } from "@/registry/new-york/dot-matrix";

export const DotMatrixSurfacesDemo = () => (
  <div className="grid w-full gap-4 md:grid-cols-2">
    <DotMatrix
      surface="light"
      spacing={22}
      className="min-h-52 rounded-xl border border-border"
    >
      <div className="flex min-h-52 flex-col justify-end p-6">
        <h4 className="text-base font-semibold">Light surface</h4>
        <p className="mt-1 text-sm opacity-75">
          Subtle border-toned dots that pulse toward charcoal ink on crests.
        </p>
      </div>
    </DotMatrix>
    <DotMatrix
      surface="dark"
      spacing={22}
      className="min-h-52 rounded-xl border border-border"
    >
      <div className="flex min-h-52 flex-col justify-end p-6">
        <h4 className="text-base font-semibold">Dark surface</h4>
        <p className="mt-1 text-sm opacity-75">
          Muted grid points illuminating toward crisp white under cursor pulse.
        </p>
      </div>
    </DotMatrix>
  </div>
);
