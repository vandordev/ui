"use client";

import { ComponentPlayground } from "@/components/component-playground";
import { MotionBackgroundStage } from "@/components/motion-background-stage";
import {
  DOT_MATRIX_SUBTITLE,
  dotMatrixPlaygroundDefinitions,
  getDotMatrixCode,
  getDotMatrixDefaults,
  getDotMatrixPreviewProps,
} from "@/lib/dot-matrix-playground";
import type { DotMatrixPlaygroundValues } from "@/lib/dot-matrix-playground";
import { DotMatrix } from "@/registry/new-york/dot-matrix";

export const DotMatrixPreview = ({
  values,
}: {
  values: DotMatrixPlaygroundValues;
}) => (
  <DotMatrix
    className={
      values.surface === "auto"
        ? "min-h-72 w-full bg-transparent"
        : "min-h-72 w-full"
    }
    {...getDotMatrixPreviewProps(values)}
  >
    <MotionBackgroundStage
      heading={values.heading}
      subtitle={DOT_MATRIX_SUBTITLE}
    />
  </DotMatrix>
);

export const DotMatrixPlayground = () => (
  <ComponentPlayground
    title="DotMatrix"
    definitions={dotMatrixPlaygroundDefinitions}
    initialValues={getDotMatrixDefaults()}
    getCode={getDotMatrixCode}
    flushPreview
    renderPreview={(values) => <DotMatrixPreview values={values} />}
    hint="Move your pointer across the matrix to expand nearby monochrome dots. Switch Surface to lock light or dark contrast. Reduced motion keeps the wave static."
  />
);
