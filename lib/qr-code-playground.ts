import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";
import type { QrCodeProps } from "@/registry/new-york/qr-code";

export const qrCodeProps = {
  className: {
    defaultValue: "Not set",
    description:
      "Classes on the svg, for example h-auto w-full max-w-72 for a fluid code.",
    type: "string",
  },
  label: {
    control: {
      initialValue: "QR code that opens the payment page",
      kind: "text",
      label: "Label",
    },
    defaultValue: "Required",
    description:
      "Accessible name describing what the code opens or pays; the svg has role img.",
    type: "string",
  },
  size: {
    control: {
      initialValue: 192,
      kind: "range",
      label: "Size",
      max: 320,
      min: 96,
      step: 16,
    },
    defaultValue: "192",
    description: "Rendered width and height in pixels.",
    type: "number",
  },
  value: {
    control: {
      initialValue: "https://example.com/pay/inv_2041",
      kind: "text",
      label: "Value",
    },
    defaultValue: "Required",
    description:
      "Text to encode, as UTF-8 bytes with error correction M. Encoded locally; nothing is sent over the network.",
    type: "string",
  },
} satisfies Record<string, PropDefinition>;

export const getQrCodeDefaults = () => getPlaygroundDefaults(qrCodeProps);
export type QrCodePlaygroundValues = ReturnType<typeof getQrCodeDefaults>;

export const getQrCodePreviewProps = (values: QrCodePlaygroundValues) =>
  ({
    label: values.label.trim() || "QR code",
    size: values.size,
    value: values.value,
  }) satisfies QrCodeProps;

export const getQrCodeCode = (values: QrCodePlaygroundValues) => {
  const props = getQrCodePreviewProps(values);
  const size = props.size === 192 ? "" : ` size={${props.size}}`;
  return `import { QrCode } from "@/components/ui/qr-code";

export const QrCodeDemo = () => (
  <QrCode value=${JSON.stringify(props.value)} label=${JSON.stringify(props.label)}${size} />
);`;
};
