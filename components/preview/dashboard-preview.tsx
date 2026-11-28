"use client";

import {
  ActivityIcon,
  CreditCardIcon,
  DollarSignIcon,
  LayoutGridIcon,
  SettingsIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react";
import { useMemo, useState } from "react";

import {
  payments,
  revenueTrend,
  methodShare,
  usd,
} from "@/components/preview/preview-data";
import type { Payment } from "@/components/preview/preview-data";
import { AppShell } from "@/registry/new-york/app-shell";
import { Badge } from "@/registry/new-york/badge";
import { BoringAvatar } from "@/registry/new-york/boring-avatar";
import { Button } from "@/registry/new-york/button";
import { AreaTrend, Donut } from "@/registry/new-york/chart";
import { Collection } from "@/registry/new-york/collection";
import type { CollectionSort } from "@/registry/new-york/collection";
import { FilterBar } from "@/registry/new-york/filter-bar";
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/new-york/frame";
import { PageContainer } from "@/registry/new-york/page-container";
import { PageHeader } from "@/registry/new-york/page-header";
import { StatsCard } from "@/registry/new-york/stats-card";

const statusBadge = {
  failed: "destructive-light",
  pending: "warning-light",
  succeeded: "success-light",
} as const;

const count = (value: number) => value.toLocaleString("en-US");

const statusLabel = {
  failed: "Failed",
  pending: "Pending",
  succeeded: "Succeeded",
};

const navigation = [
  { icon: <LayoutGridIcon />, id: "overview", label: "Overview" },
  { icon: <CreditCardIcon />, id: "payments", label: "Payments" },
  { icon: <UsersIcon />, id: "customers", label: "Customers" },
  { icon: <WalletIcon />, id: "payouts", label: "Payouts" },
  { icon: <SettingsIcon />, id: "settings", label: "Settings" },
];

const activity = [
  { text: "paid invoice INV-4421", time: "2 min ago", who: "Ada Lovelace" },
  {
    text: "requested a refund for pay_1039",
    time: "18 min ago",
    who: "Katherine Johnson",
  },
  { text: "added a bank account", time: "1 hour ago", who: "Alan Turing" },
  {
    text: "upgraded to the Team plan",
    time: "3 hours ago",
    who: "Grace Hopper",
  },
];

const columns = [
  {
    cell: (payment: Payment) => payment.buyer,
    header: "Buyer",
    id: "buyer",
    slot: "title" as const,
  },
  {
    cell: (payment: Payment) => payment.method,
    header: "Method",
    id: "method",
  },
  {
    cell: (payment: Payment) => (
      <Badge variant={statusBadge[payment.status]} size="sm">
        {statusLabel[payment.status]}
      </Badge>
    ),
    header: "Status",
    id: "status",
  },
  { cell: (payment: Payment) => payment.date, header: "Date", id: "date" },
  {
    align: "end" as const,
    cell: (payment: Payment) => usd(payment.amount),
    header: "Amount",
    id: "amount",
    sortable: true,
  },
];

const statusOptions = [
  { label: "Succeeded", value: "succeeded" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
];

export const DashboardPreview = ({
  embedded = false,
}: {
  embedded?: boolean;
}) => {
  const [active, setActive] = useState("overview");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<CollectionSort>({
    direction: "desc",
    id: "amount",
  });

  const rows = useMemo(
    () =>
      payments
        .filter(
          (payment) =>
            (!status || payment.status === status) &&
            payment.buyer.toLowerCase().includes(query.trim().toLowerCase())
        )
        .toSorted((a, b) =>
          sort.direction === "asc" ? a.amount - b.amount : b.amount - a.amount
        ),
    [query, sort, status]
  );

  return (
    <div
      className={
        embedded
          ? "h-[44rem]"
          : "h-[calc(100svh-var(--header-height)-3rem)] min-h-[40rem] px-2 pb-2"
      }
    >
      <AppShell
        brand={{ icon: <LayoutGridIcon />, name: "Acme Pay" }}
        navigation={navigation.map((item) => ({
          ...item,
          active: item.id === active,
          onClick: () => setActive(item.id),
        }))}
        header={<span className="truncate text-sm font-medium">Acme Inc.</span>}
        actions={<Button size="sm">New payment</Button>}
        user={{
          avatar: <BoringAvatar name="Ada Lovelace" size={28} />,
          description: "ada@example.com",
          items: [
            { id: "profile", label: "Profile" },
            { id: "billing", label: "Billing" },
            { id: "signout", label: "Sign out" },
          ],
          name: "Ada Lovelace",
        }}
        inset
        className="h-full min-h-0 rounded-xl border border-border md:h-full [&_[data-slot=app-shell-sidebar]]:h-full [&_[data-slot=app-shell-header]]:static [&_[data-slot=app-shell-main]]:overflow-y-auto"
      >
        <PageContainer className="flex flex-col gap-4">
          <PageHeader
            title="Overview"
            description="Revenue, payments and customer activity for the last 14 days."
            actions={
              <Button variant="outline" size="sm">
                Export
              </Button>
            }
          />
          <StatsCard
            ariaLabel="Key metrics"
            items={[
              {
                badge: { label: "+12.5%", variant: "secondary" },
                caption: "vs previous 14 days",
                icon: DollarSignIcon,
                key: "revenue",
                title: "Revenue",
                value: { format: usd, target: 45_231 },
              },
              {
                badge: { label: "+4.2%", variant: "secondary" },
                caption: "new this period",
                icon: UsersIcon,
                key: "customers",
                title: "Customers",
                value: { format: count, target: 2350 },
              },
              {
                badge: { label: "-1.1%", variant: "destructive" },
                caption: "failed payments",
                icon: CreditCardIcon,
                key: "payments",
                title: "Payments",
                value: { format: count, target: 1328 },
              },
              {
                badge: { label: "Live", variant: "outline" },
                caption: "active right now",
                icon: ActivityIcon,
                key: "active",
                title: "Active now",
                value: { format: count, target: 573 },
              },
            ]}
          />
          <div className="grid gap-4 lg:grid-cols-3">
            <Frame className="lg:col-span-2">
              <FrameHeader>
                <FrameTitle>Revenue</FrameTitle>
                <FrameDescription>Daily gross revenue</FrameDescription>
              </FrameHeader>
              <FramePanel>
                <AreaTrend
                  data={revenueTrend}
                  label="Daily revenue"
                  formatValue={usd}
                  height={240}
                />
              </FramePanel>
            </Frame>
            <Frame>
              <FrameHeader>
                <FrameTitle>Payment methods</FrameTitle>
                <FrameDescription>Share of payments</FrameDescription>
              </FrameHeader>
              <FramePanel>
                <Donut
                  data={methodShare}
                  label="Share of payments by method"
                  formatValue={(value) => value.toLocaleString("en-US")}
                  center={{ caption: "payments", value: "1,328" }}
                />
              </FramePanel>
            </Frame>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Frame className="lg:col-span-2">
              <FrameHeader>
                <FrameTitle>Recent payments</FrameTitle>
              </FrameHeader>
              <FramePanel className="flex flex-col gap-3">
                <FilterBar
                  search={{
                    onChange: setQuery,
                    placeholder: "Search buyers…",
                    value: query,
                  }}
                  filters={[
                    {
                      id: "status",
                      label: "Status",
                      onChange: setStatus,
                      options: statusOptions,
                      value: status,
                    },
                  ]}
                  onClear={() => {
                    setQuery("");
                    setStatus("");
                  }}
                />
                <Collection
                  label="Recent payments"
                  items={rows}
                  columns={columns}
                  getKey={(payment) => payment.id}
                  sort={sort}
                  onSortChange={setSort}
                />
              </FramePanel>
            </Frame>
            <Frame>
              <FrameHeader>
                <FrameTitle>Activity</FrameTitle>
              </FrameHeader>
              <FramePanel>
                <ul className="flex flex-col gap-4">
                  {activity.map((item) => (
                    <li key={item.who + item.time} className="flex gap-3">
                      <BoringAvatar name={item.who} size={32} />
                      <div className="min-w-0 text-sm">
                        <p>
                          <span className="font-medium">{item.who}</span>{" "}
                          <span className="text-muted-foreground">
                            {item.text}
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.time}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </FramePanel>
            </Frame>
          </div>
        </PageContainer>
      </AppShell>
    </div>
  );
};
