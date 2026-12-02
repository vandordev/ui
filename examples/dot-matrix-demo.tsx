import { DotMatrix } from "@/registry/new-york/dot-matrix";

export const DotMatrixDemo = () => (
  <DotMatrix className="min-h-64 w-full rounded-xl border border-border">
    <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
      <h3 className="text-xl font-semibold tracking-tight">Dot Matrix Pulse</h3>
      <p className="mt-2 max-w-md text-sm opacity-75">
        Signed-distance dot grid modulated by Simplex waves and pointer focus.
      </p>
    </div>
  </DotMatrix>
);
