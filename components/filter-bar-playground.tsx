"use client";

import { useState } from "react";

import { ComponentPlayground } from "@/components/component-playground";
import {
  filterBarProps,
  filterBarSortOptions,
  filterBarStatusOptions,
  getFilterBarCode,
  getFilterBarDefaults,
} from "@/lib/filter-bar-playground";
import type { FilterBarPlaygroundValues } from "@/lib/filter-bar-playground";
import { FilterBar } from "@/registry/new-york/filter-bar";

export const FilterBarPreview = ({
  values,
}: {
  values: FilterBarPlaygroundValues;
}) => {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("created:desc");
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        search={
          values.search
            ? {
                onChange: setQuery,
                placeholder: "Search payments…",
                value: query,
              }
            : undefined
        }
        filters={
          values.filters
            ? [
                {
                  id: "status",
                  label: "Status",
                  onChange: setStatus,
                  options: filterBarStatusOptions,
                  value: status,
                },
              ]
            : []
        }
        sort={
          values.sort
            ? { onChange: setSort, options: filterBarSortOptions, value: sort }
            : undefined
        }
        onClear={() => {
          setQuery("");
          setStatus("");
        }}
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {JSON.stringify({ query, sort, status })}
      </p>
    </div>
  );
};

export const FilterBarPlayground = () => (
  <ComponentPlayground
    title="Filter Bar"
    definitions={filterBarProps}
    initialValues={getFilterBarDefaults()}
    getCode={getFilterBarCode}
    renderPreview={(values) => <FilterBarPreview values={values} />}
    hint="Add a Status filter from the Filter menu; the chip removes it. Typed text and chosen filters are transient state, not part of the code."
  />
);
