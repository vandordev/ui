"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { Tabs } from "@/registry/new-york/tabs";

const pages = [
  { href: `${ROUTES.PREVIEW}/dashboard`, label: "Dashboard" },
  { href: `${ROUTES.PREVIEW}/application`, label: "Application" },
  { href: `${ROUTES.PREVIEW}/mail`, label: "Mail" },
  { href: `${ROUTES.PREVIEW}/cards`, label: "Cards" },
];

export const PreviewNav = () => {
  const pathname = usePathname();
  return (
    <Tabs
      aria-label="Preview pages"
      size="sm"
      variant="pill"
      items={pages.map((page) => ({
        active: pathname === page.href,
        key: page.href,
        link: <Link href={page.href}>{page.label}</Link>,
      }))}
    />
  );
};
