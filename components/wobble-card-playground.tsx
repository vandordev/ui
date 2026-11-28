"use client";

import { CreditCard } from "lucide-react";

import { ComponentPlayground } from "@/components/component-playground";
import {
  getWobbleCardCode,
  getWobbleCardDefaults,
  wobbleCardProps,
} from "@/lib/wobble-card-playground";
import type { WobbleCardPlaygroundValues } from "@/lib/wobble-card-playground";
import { WobbleCard } from "@/registry/new-york/wobble-card";

export const WobbleCardPreview = ({
  values,
}: {
  values: WobbleCardPlaygroundValues;
}) => (
  <WobbleCard containerClassName="min-h-56 w-full max-w-md">
    <h2 className="relative text-2xl font-semibold">{values.children}</h2>
    <CreditCard
      aria-hidden="true"
      strokeWidth={1}
      className="absolute -right-5 -bottom-8 size-48 opacity-20"
    />
  </WobbleCard>
);

export const WobbleCardPlayground = () => (
  <ComponentPlayground
    title="Wobble Card"
    definitions={wobbleCardProps}
    initialValues={getWobbleCardDefaults()}
    getCode={getWobbleCardCode}
    renderPreview={(values) => <WobbleCardPreview values={values} />}
    hint="Move the pointer over the card. Reduced motion keeps it still."
  />
);
