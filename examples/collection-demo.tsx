"use client";

import { CollectionPreview } from "@/components/collection-playground";

export const CollectionDemo = () => (
  <CollectionPreview values={{ items: 4, layout: "table", linked: true }} />
);
