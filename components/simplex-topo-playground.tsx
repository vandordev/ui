"use client";

import { ComponentPlayground } from "@/components/component-playground";
import { MotionBackgroundStage } from "@/components/motion-background-stage";
import {
  getSimplexTopoCode,
  getSimplexTopoDefaults,
  getSimplexTopoPreviewProps,
  SIMPLEX_TOPO_SUBTITLE,
  simplexTopoPlaygroundDefinitions,
} from "@/lib/simplex-topo-playground";
import type { SimplexTopoPlaygroundValues } from "@/lib/simplex-topo-playground";
import { SimplexTopo } from "@/registry/new-york/simplex-topo";

export const SimplexTopoPreview = ({
  values,
}: {
  values: SimplexTopoPlaygroundValues;
}) => (
  <SimplexTopo
    className={
      values.surface === "auto"
        ? "min-h-72 w-full bg-transparent"
        : "min-h-72 w-full"
    }
    {...getSimplexTopoPreviewProps(values)}
  >
    <MotionBackgroundStage
      heading={values.heading}
      subtitle={SIMPLEX_TOPO_SUBTITLE}
    />
  </SimplexTopo>
);

export const SimplexTopoPlayground = () => (
  <ComponentPlayground
    title="SimplexTopo"
    definitions={simplexTopoPlaygroundDefinitions}
    initialValues={getSimplexTopoDefaults()}
    getCode={getSimplexTopoCode}
    flushPreview
    renderPreview={(values) => <SimplexTopoPreview values={values} />}
    hint="Move your pointer across the frame to warp the monochrome elevation contours. Switch Surface to lock light or dark ink, or keep auto to follow the site theme. Reduced motion renders a static frame."
  />
);
