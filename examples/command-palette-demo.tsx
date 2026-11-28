"use client";

import { CommandPalettePreview } from "@/components/command-palette-playground";

export const CommandPaletteDemo = () => (
  <CommandPalettePreview
    values={{ hints: true, placeholder: "Search pages and commands…" }}
  />
);
