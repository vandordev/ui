"use client";
/* eslint-disable jsx-a11y/label-has-associated-control -- RadioGroupItem renders a native input inside the enclosing label. */

import { useState } from "react";

import { RadioGroup, RadioGroupItem } from "@/registry/new-york/radio-group";

const methods = [
  { label: "Bank transfer", value: "bank" },
  { label: "QRIS", value: "qris" },
  { label: "Credit card", value: "card" },
];

export const RadioGroupDemo = () => {
  const [method, setMethod] = useState("qris");
  return (
    <div className="flex flex-col gap-3">
      <RadioGroup
        aria-label="Payment method"
        value={method}
        onValueChange={setMethod}
      >
        {methods.map((option) => (
          <label key={option.value} className="flex items-center gap-3 text-sm">
            <RadioGroupItem value={option.value} />
            {option.label}
          </label>
        ))}
      </RadioGroup>
      <p className="text-sm text-muted-foreground">Selected: {method}</p>
    </div>
  );
};
