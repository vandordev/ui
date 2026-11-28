import { QrCode } from "@/registry/new-york/qr-code";

export const QrCodeDemo = () => (
  <figure className="flex flex-col items-center gap-3">
    <QrCode
      value="https://example.com/pay/inv_2041"
      label="QR code that opens the payment page for invoice 2041"
      className="h-auto w-full max-w-48 rounded-md"
    />
    <figcaption className="text-sm text-muted-foreground">
      Scan to pay invoice 2041
    </figcaption>
  </figure>
);
