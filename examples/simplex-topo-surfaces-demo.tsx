import { SimplexTopo } from "@/registry/new-york/simplex-topo";

export const SimplexTopoSurfacesDemo = () => (
  <div className="grid w-full gap-4 md:grid-cols-2">
    <SimplexTopo
      surface="light"
      lines={9}
      className="min-h-52 rounded-xl border border-border"
    >
      <div className="flex min-h-52 flex-col justify-end p-6">
        <h4 className="text-base font-semibold">Light surface</h4>
        <p className="mt-1 text-sm opacity-75">
          Locks chalk-white ground and graphite lines regardless of host theme.
        </p>
      </div>
    </SimplexTopo>
    <SimplexTopo
      surface="dark"
      lines={9}
      className="min-h-52 rounded-xl border border-border"
    >
      <div className="flex min-h-52 flex-col justify-end p-6">
        <h4 className="text-base font-semibold">Dark surface</h4>
        <p className="mt-1 text-sm opacity-75">
          Locks obsidian ground and silver contours with high-contrast text.
        </p>
      </div>
    </SimplexTopo>
  </div>
);
