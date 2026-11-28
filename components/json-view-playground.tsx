"use client";

import { ComponentPlayground } from "@/components/component-playground";
import {
  jsonViewProps,
  getJsonViewCode,
  getJsonViewDefaults,
  getJsonViewPreviewProps,
} from "@/lib/json-view-playground";
import type { JsonViewPlaygroundValues } from "@/lib/json-view-playground";
import { JsonView } from "@/registry/new-york/json-view";

export const JsonViewPreview = ({
  values,
}: {
  values: JsonViewPlaygroundValues;
}) => (
  <JsonView
    key={values.maxHeight}
    className="w-full max-w-md"
    {...getJsonViewPreviewProps(values)}
  />
);

export const JsonViewPlayground = () => (
  <ComponentPlayground
    title="JSON View"
    definitions={jsonViewProps}
    initialValues={getJsonViewDefaults()}
    getCode={getJsonViewCode}
    renderPreview={(values) => <JsonViewPreview values={values} />}
    hint="Show all expands transient state; changing Max height remounts the view so the collapse is measured again."
  />
);
