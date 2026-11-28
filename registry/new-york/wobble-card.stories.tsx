import type { Meta, StoryObj } from "@storybook/react";
import { Building2, CreditCard, Wallet } from "lucide-react";

import { WobbleCard } from "./wobble-card";

const meta = {
  args: { children: null },
  component: WobbleCard,
  parameters: { layout: "padded" },
  title: "Vandor UI/Wobble Card",
} satisfies Meta<typeof WobbleCard>;

export default meta;
export const PointerTracking: StoryObj<typeof meta> = {
  render: (args) => (
    <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-3">
      <WobbleCard {...args} containerClassName="min-h-56 lg:col-span-2">
        <h2 className="relative text-2xl font-semibold">Payments</h2>
        <CreditCard
          aria-hidden="true"
          strokeWidth={1}
          className="absolute -right-5 -bottom-8 size-48 opacity-20"
        />
      </WobbleCard>
      <WobbleCard {...args} containerClassName="min-h-56">
        <h2 className="relative text-2xl font-semibold">Payouts</h2>
        <Wallet
          aria-hidden="true"
          strokeWidth={1}
          className="absolute -right-5 -bottom-8 size-48 opacity-20"
        />
      </WobbleCard>
      <WobbleCard {...args} containerClassName="min-h-56 lg:col-span-3">
        <h2 className="relative text-2xl font-semibold">Clinics</h2>
        <Building2
          aria-hidden="true"
          strokeWidth={1}
          className="absolute -right-5 -bottom-8 size-48 opacity-20"
        />
      </WobbleCard>
    </div>
  ),
};
