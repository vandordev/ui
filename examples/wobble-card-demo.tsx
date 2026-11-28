import { Building2, CreditCard, Wallet } from "lucide-react";

import { WobbleCard } from "@/registry/new-york/wobble-card";

const art = "absolute -right-5 -bottom-8 size-48 opacity-20";

export const WobbleCardDemo = () => (
  <div className="grid w-full gap-4 lg:grid-cols-3">
    <WobbleCard containerClassName="min-h-48 lg:col-span-2">
      <h3 className="relative text-xl font-semibold">Payments</h3>
      <CreditCard aria-hidden="true" strokeWidth={1} className={art} />
    </WobbleCard>
    <WobbleCard containerClassName="min-h-48">
      <h3 className="relative text-xl font-semibold">Payouts</h3>
      <Wallet aria-hidden="true" strokeWidth={1} className={art} />
    </WobbleCard>
    <WobbleCard containerClassName="min-h-48 lg:col-span-3">
      <h3 className="relative text-xl font-semibold">Organizations</h3>
      <Building2 aria-hidden="true" strokeWidth={1} className={art} />
    </WobbleCard>
  </div>
);
