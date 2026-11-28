"use client";

import { ComponentPlayground } from "@/components/component-playground";
import {
  moneyProps,
  getMoneyCode,
  getMoneyDefaults,
  getMoneyPreviewProps,
} from "@/lib/money-playground";
import type { MoneyPlaygroundValues } from "@/lib/money-playground";
import { Money } from "@/registry/new-york/money";

export const MoneyPreview = ({ values }: { values: MoneyPlaygroundValues }) => (
  <Money {...getMoneyPreviewProps(values)} />
);

export const MoneyPlayground = () => (
  <ComponentPlayground
    title="Money"
    definitions={moneyProps}
    initialValues={getMoneyDefaults()}
    getCode={getMoneyCode}
    renderPreview={(values) => <MoneyPreview values={values} />}
  />
);
