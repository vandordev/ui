"use client";

import { FilterBarPreview } from "@/components/filter-bar-playground";

export const FilterBarDemo = () => (
  <FilterBarPreview values={{ filters: true, search: true, sort: true }} />
);
