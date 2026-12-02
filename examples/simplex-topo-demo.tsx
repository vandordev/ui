import { SimplexTopo } from "@/registry/new-york/simplex-topo";

export const SimplexTopoDemo = () => (
  <SimplexTopo className="min-h-64 w-full rounded-xl border border-border">
    <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
      <h3 className="text-xl font-semibold tracking-tight">
        Monochrome Contours
      </h3>
      <p className="mt-2 max-w-md text-sm opacity-75">
        Two-octave 3D Simplex elevation lines that follow the active light or
        dark theme.
      </p>
    </div>
  </SimplexTopo>
);
