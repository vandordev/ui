import type { PropDefinition } from "@/lib/playground";
import { getPlaygroundDefaults } from "@/lib/playground";

export const commandPaletteProps = {
  hints: {
    control: { initialValue: true as boolean, kind: "boolean", label: "Hints" },
    defaultValue: "Demo",
    description:
      "Demo control for each item's hint (trailing text such as a shortcut).",
    type: "demo",
  },
  items: {
    defaultValue: "Required",
    description:
      "Items with id, label and group, plus optional icon and hint. Groups render in the order they first appear; typing a group name also matches its items.",
    type: "readonly CommandPaletteItem[]",
  },
  labels: {
    defaultValue: "English",
    description:
      "Localized title, placeholder, empty, close, activate and keyboard instructions.",
    type: "CommandPaletteLabels",
  },
  onOpenChange: {
    defaultValue: "Required",
    description: "Controlled visibility, including Escape and outside presses.",
    type: "(open: boolean) => void",
  },
  onQueryChange: {
    defaultValue: "Not set",
    description:
      "The typed text, for items built from it such as an ID lookup. Starts empty on every open.",
    type: "(query: string) => void",
  },
  onSelect: {
    defaultValue: "Required",
    description: "Called on click or Enter after the palette closes itself.",
    type: "(item: Item) => void",
  },
  open: {
    defaultValue: "Required",
    description:
      "Controlled open state. Bind Cmd/Ctrl+K in your app to open it.",
    type: "boolean",
  },
  placeholder: {
    control: {
      initialValue: "Search pages and commands…",
      kind: "text",
      label: "Placeholder",
    },
    defaultValue: '"Search pages and commands…"',
    description: "labels.placeholder: the input placeholder.",
    type: "string",
  },
} satisfies Record<string, PropDefinition>;

export const getCommandPaletteDefaults = () =>
  getPlaygroundDefaults(commandPaletteProps);
export type CommandPalettePlaygroundValues = ReturnType<
  typeof getCommandPaletteDefaults
>;

export const commandPaletteLabels = (placeholder: string) => ({
  activate: "Open",
  close: "Close command palette",
  empty: "No results.",
  instructions:
    "Use the arrow keys to move and Enter to open the highlighted item.",
  placeholder: placeholder.trim() || "Search pages and commands…",
  title: "Command palette",
});

export const getCommandPaletteCode = (
  values: CommandPalettePlaygroundValues
) => {
  const hint = (text: string) => (values.hints ? `, hint: "${text}"` : "");
  return `"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/ui/command-palette";

const items = [
  { id: "overview", label: "Overview", group: "Pages"${hint("G O")} },
  { id: "payments", label: "Payments", group: "Pages"${hint("G P")} },
  { id: "settings", label: "Workspace settings", group: "Settings"${hint("Page")} },
];

export const CommandPaletteDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open palette
      </Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={items}
        onSelect={(item) => console.log(item.id)}
        labels={${JSON.stringify(commandPaletteLabels(values.placeholder))}}
      />
    </>
  );
};`;
};
