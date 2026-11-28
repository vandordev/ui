import { Money } from "@/registry/new-york/money";

export const MoneyDemo = () => (
  <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-2 text-sm">
    <dt className="text-muted-foreground">Subtotal</dt>
    <dd className="text-right">
      <Money amount="125000000" currency="IDR" locale="id-ID" />
    </dd>
    <dt className="text-muted-foreground">Refund</dt>
    <dd className="text-right">
      <Money amount="25000000" currency="IDR" locale="id-ID" sign="negative" />
    </dd>
    <dt className="text-muted-foreground">Card fee</dt>
    <dd className="text-right">
      <Money amount="1999" currency="USD" />
    </dd>
  </dl>
);
