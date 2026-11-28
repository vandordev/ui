"use client";

import { ComponentPlayground } from "@/components/component-playground";
import {
  qrCodeProps,
  getQrCodeCode,
  getQrCodeDefaults,
  getQrCodePreviewProps,
} from "@/lib/qr-code-playground";
import type { QrCodePlaygroundValues } from "@/lib/qr-code-playground";
import { QrCode } from "@/registry/new-york/qr-code";

export const QrCodePreview = ({
  values,
}: {
  values: QrCodePlaygroundValues;
}) => <QrCode {...getQrCodePreviewProps(values)} />;

export const QrCodePlayground = () => (
  <ComponentPlayground
    title="QR Code"
    definitions={qrCodeProps}
    initialValues={getQrCodeDefaults()}
    getCode={getQrCodeCode}
    renderPreview={(values) => <QrCodePreview values={values} />}
  />
);
