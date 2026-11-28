"use client";

import { ComponentPlayground } from "@/components/component-playground";
import {
  copyableIdProps,
  getCopyableIdCode,
  getCopyableIdDefaults,
  getCopyableIdPreviewProps,
} from "@/lib/copyable-id-playground";
import type { CopyableIdPlaygroundValues } from "@/lib/copyable-id-playground";
import { CopyableId } from "@/registry/new-york/copyable-id";

export const CopyableIdPreview = ({
  values,
}: {
  values: CopyableIdPlaygroundValues;
}) => <CopyableId {...getCopyableIdPreviewProps(values)} />;

export const CopyableIdPlayground = () => (
  <ComponentPlayground
    title="Copyable ID"
    definitions={copyableIdProps}
    initialValues={getCopyableIdDefaults()}
    getCode={getCopyableIdCode}
    renderPreview={(values) => <CopyableIdPreview values={values} />}
    hint="Copying needs clipboard permission; when it is denied the button stays silent and the value remains selectable."
  />
);
