"use client";

import { LayoutDashboard, CreditCard, Settings } from "lucide-react";
import { useState } from "react";

import { ComponentPlayground } from "@/components/component-playground";
import {
  commandPaletteLabels,
  commandPaletteProps,
  getCommandPaletteCode,
  getCommandPaletteDefaults,
} from "@/lib/command-palette-playground";
import type { CommandPalettePlaygroundValues } from "@/lib/command-palette-playground";
import { Button } from "@/registry/new-york/button";
import { CommandPalette } from "@/registry/new-york/command-palette";

export const CommandPalettePreview = ({
  values,
}: {
  values: CommandPalettePlaygroundValues;
}) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const hint = (text: string) => (values.hints ? text : undefined);
  const items = [
    {
      group: "Pages",
      hint: hint("G O"),
      icon: <LayoutDashboard />,
      id: "overview",
      label: "Overview",
    },
    {
      group: "Pages",
      hint: hint("G P"),
      icon: <CreditCard />,
      id: "payments",
      label: "Payments",
    },
    {
      group: "Settings",
      hint: hint("Page"),
      icon: <Settings />,
      id: "settings",
      label: "Workspace settings",
    },
  ];
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open palette
      </Button>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {selected ? `Selected: ${selected}` : "Nothing selected"}
      </p>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={items}
        onSelect={(item) => setSelected(item.label)}
        labels={commandPaletteLabels(values.placeholder)}
      />
    </div>
  );
};

export const CommandPalettePlayground = () => (
  <ComponentPlayground
    title="Command Palette"
    definitions={commandPaletteProps}
    initialValues={getCommandPaletteDefaults()}
    getCode={getCommandPaletteCode}
    renderPreview={(values) => <CommandPalettePreview values={values} />}
    hint="Open the palette, type to filter (group names match too), and press Enter. Escape closes it and returns focus to the button."
  />
);
