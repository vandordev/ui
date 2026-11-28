"use client";
/* eslint-disable jsx-a11y/label-has-associated-control -- RadioGroupItem renders a native input inside the enclosing label. */

import { ComponentPlayground } from "@/components/component-playground";
import {
  getRadioGroupCode,
  getRadioGroupDefaults,
  radioGroupOptions,
  radioGroupProps,
} from "@/lib/radio-group-playground";
import type { RadioGroupPlaygroundValues } from "@/lib/radio-group-playground";
import { RadioGroup, RadioGroupItem } from "@/registry/new-york/radio-group";

export const RadioGroupPreview = ({
  values,
}: {
  values: RadioGroupPlaygroundValues;
}) => (
  <RadioGroup
    key={values.defaultValue}
    aria-label="Payment method"
    defaultValue={values.defaultValue}
    disabled={values.disabled}
    readOnly={values.readOnly}
  >
    {radioGroupOptions.map((option) => (
      <label key={option.value} className="flex items-center gap-3 text-sm">
        <RadioGroupItem value={option.value} animated={values.animated} />
        {option.label}
      </label>
    ))}
  </RadioGroup>
);

export const RadioGroupPlayground = () => (
  <ComponentPlayground
    title="Radio Group"
    definitions={radioGroupProps}
    initialValues={getRadioGroupDefaults()}
    getCode={getRadioGroupCode}
    renderPreview={(values) => <RadioGroupPreview values={values} />}
    hint="Arrow keys move the selection. Code captures configuration, not transient clicks; Initial value remounts the group."
  />
);
