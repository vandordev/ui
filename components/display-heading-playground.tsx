"use client";

import { ComponentPlayground } from "@/components/component-playground";
import {
  displayHeadingProps,
  getDisplayHeadingCode,
  getDisplayHeadingDefaults,
  getDisplayHeadingPreviewProps,
} from "@/lib/display-heading-playground";
import type { DisplayHeadingPlaygroundValues } from "@/lib/display-heading-playground";
import { DisplayHeading } from "@/registry/new-york/display-heading";

export const DisplayHeadingPreview = ({
  values,
}: {
  values: DisplayHeadingPlaygroundValues;
}) => <DisplayHeading {...getDisplayHeadingPreviewProps(values)} />;

export const DisplayHeadingPlayground = () => (
  <ComponentPlayground
    title="Display Heading"
    definitions={displayHeadingProps}
    initialValues={getDisplayHeadingDefaults()}
    getCode={getDisplayHeadingCode}
    renderPreview={(values) => <DisplayHeadingPreview values={values} />}
  />
);
