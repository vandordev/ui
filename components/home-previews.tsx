"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { ApplicationPreview } from "@/components/preview/application-preview";
import { CardsPreview } from "@/components/preview/cards-preview";
import { DashboardPreview } from "@/components/preview/dashboard-preview";
import { MailPreview } from "@/components/preview/mail-preview";
import { ROUTES } from "@/constants/routes";
import { Tabs } from "@/registry/new-york/tabs";

const previews: {
  content: ReactNode;
  label: string;
  path: string;
  value: string;
}[] = [
  {
    content: <DashboardPreview embedded />,
    label: "Dashboard",
    path: "dashboard",
    value: "dashboard",
  },
  {
    content: <ApplicationPreview />,
    label: "Application",
    path: "application",
    value: "application",
  },
  {
    content: <MailPreview embedded />,
    label: "Mail",
    path: "mail",
    value: "mail",
  },
  { content: <CardsPreview />, label: "Cards", path: "cards", value: "cards" },
];

// AppShell previews fill the frame; the page-style previews scroll inside it.
const scrolls = new Set(["application", "cards"]);

export const HomePreviews = () => (
  <div className="flex flex-col gap-4">
    <Tabs
      aria-label="Example layouts"
      variant="pill"
      size="sm"
      defaultValue="dashboard"
      className="gap-4"
      items={previews.map((preview) => ({
        content: (
          <div className="mt-4 flex flex-col gap-2">
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <div
                className={
                  scrolls.has(preview.value)
                    ? "h-[44rem] overflow-y-auto"
                    : undefined
                }
              >
                {preview.content}
              </div>
            </div>
            <p className="text-right text-sm text-muted-foreground">
              <Link
                href={`${ROUTES.PREVIEW}/${preview.path}`}
                className="underline underline-offset-4 hover:text-foreground"
              >
                Open the {preview.label.toLowerCase()} example full screen
              </Link>
            </p>
          </div>
        ),
        label: preview.label,
        value: preview.value,
      }))}
    />
  </div>
);
