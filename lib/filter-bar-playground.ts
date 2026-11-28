import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";

export const filterBarStatusOptions = [
  { label: "Succeeded", value: "succeeded" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
] as const;

export const filterBarSortOptions = [
  { label: "Newest", value: "created:desc" },
  { label: "Oldest", value: "created:asc" },
  { label: "Largest amount", value: "amount:desc" },
] as const;

export const filterBarProps = {
  className: {
    defaultValue: "Not set",
    description: "Classes merged on the bar root.",
    type: "string",
  },
  end: {
    defaultValue: "Not set",
    description:
      "Extra controls at the end of the bar, such as a secondary action.",
    type: "ReactNode",
  },
  filters: {
    control: {
      initialValue: true as boolean,
      kind: "boolean",
      label: "Status filter",
    },
    defaultValue: "[]",
    description:
      'Single-choice filters added from the Filter menu. "" means no filter. Active filters show as removable chips; each owns its value and onChange.',
    type: "readonly FilterField[]",
  },
  labels: {
    defaultValue: "English",
    description:
      "Localized text: filter, filters, clear, sort, all, and remove(field) / change(field) for chip buttons.",
    type: "FilterBarLabels",
  },
  onClear: {
    defaultValue: "Not set",
    description:
      "Shows a Clear filters button while a filter or search text is active.",
    type: "() => void",
  },
  search: {
    control: {
      initialValue: true as boolean,
      kind: "boolean",
      label: "Search",
    },
    defaultValue: "Not set",
    description:
      "Controlled search input. The consumer owns debouncing and what the text matches.",
    type: "{ value; onChange; placeholder; label? }",
  },
  sort: {
    control: { initialValue: true as boolean, kind: "boolean", label: "Sort" },
    defaultValue: "Not set",
    description:
      "Optional sort menu. Offer only orders the data source supports; sorting one page of results would mislead.",
    type: "{ value; options; onChange }",
  },
} satisfies Record<string, PropDefinition>;

export const getFilterBarDefaults = () => getPlaygroundDefaults(filterBarProps);
export type FilterBarPlaygroundValues = ReturnType<typeof getFilterBarDefaults>;

export const getFilterBarCode = (values: FilterBarPlaygroundValues) => {
  const lines = [
    values.search
      ? '      search={{ value: query, onChange: setQuery, placeholder: "Search payments…" }}'
      : "",
    values.filters
      ? `      filters={[\n        {\n          id: "status",\n          label: "Status",\n          options: ${JSON.stringify(filterBarStatusOptions)},\n          value: status,\n          onChange: setStatus,\n        },\n      ]}`
      : "",
    values.sort
      ? `      sort={{ value: sort, options: ${JSON.stringify(filterBarSortOptions)}, onChange: setSort }}`
      : "",
    '      onClear={() => {\n        setQuery("");\n        setStatus("");\n      }}',
  ].filter(Boolean);
  return `"use client";

import { useState } from "react";

import { FilterBar } from "@/components/ui/filter-bar";

export const FilterBarDemo = () => {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("created:desc");
  return (
    <FilterBar
${lines.join("\n")}
    />
  );
};`;
};
