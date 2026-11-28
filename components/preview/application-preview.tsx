"use client";
/* eslint-disable sort-keys -- sample data is easier to read in domain order */

import { ArrowUpIcon, PhoneIcon, SendIcon, VideoIcon } from "lucide-react";
import { useState } from "react";

import { people } from "@/components/preview/preview-data";
import { Badge } from "@/registry/new-york/badge";
import { BoringAvatar } from "@/registry/new-york/boring-avatar";
import { Button } from "@/registry/new-york/button";
import { AreaTrend } from "@/registry/new-york/chart";
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/new-york/frame";
import { Input } from "@/registry/new-york/input";
import { Money } from "@/registry/new-york/money";
import { PageContainer } from "@/registry/new-york/page-container";
import { Tabs } from "@/registry/new-york/tabs";

const tickers = [
  { change: 1.25, name: "SDCN", price: 12_074_800 },
  { change: -0.42, name: "ACME", price: 8_423_150 },
  { change: 2.18, name: "TWKN", price: 4_501_975 },
  { change: -1.07, name: "VEGA", price: 987_420 },
];

const series = (length: number, base: number) =>
  Array.from({ length }, (_, index) => ({
    label: `${index + 1}`,
    value: Math.round(
      base + Math.sin(index / 2.2) * base * 0.06 + index * base * 0.004
    ),
  }));

const ranges = {
  "1M": series(30, 12_000),
  "1W": series(7, 11_500),
  "1Y": series(52, 9500),
};

const transactions = {
  cancelled: [
    {
      amount: "4900",
      id: "t6",
      note: "Subscription renewal",
      title: "Cloud hosting",
      date: "Nov 18",
    },
  ],
  completed: [
    {
      amount: "54200",
      id: "t1",
      note: "2024 income tax refund",
      title: "Tax refund",
      date: "Dec 20",
    },
    {
      amount: "80000",
      id: "t2",
      note: "Invoice INV-4421, website redesign",
      title: "Freelance payment",
      date: "Dec 14",
    },
    {
      amount: "250000",
      id: "t3",
      note: "Monthly salary, November payroll",
      title: "Salary payment",
      date: "Dec 01",
    },
  ],
  pending: [
    {
      amount: "12900",
      id: "t4",
      note: "Awaiting bank confirmation",
      title: "Equipment purchase",
      date: "Dec 21",
    },
    {
      amount: "3500",
      id: "t5",
      note: "Scheduled for tomorrow",
      title: "Domain renewal",
      date: "Dec 22",
    },
  ],
} as const;

const feed = [
  {
    kind: "meeting",
    text: "booked a call tomorrow at 4:00 PM",
    detail: "Team meeting",
    time: "2 mins ago",
    who: people[0].name,
  },
  {
    kind: "task",
    text: "completed Sprint 12",
    detail: "All tasks completed",
    time: "9 mins ago",
    who: people[1].name,
  },
  {
    kind: "task",
    text: "uploaded a file to Legal folder",
    detail: "Report.pdf",
    time: "10 mins ago",
    who: people[1].name,
  },
  {
    kind: "task",
    text: "uploaded a file to Design assets",
    detail: "Homepage_v3.fig",
    time: "24 mins ago",
    who: people[2].name,
  },
  {
    kind: "meeting",
    text: "scheduled a review on Friday at 10:00 AM",
    detail: "Quarterly review",
    time: "1 hour ago",
    who: people[3].name,
  },
] as const;

const FeedList = ({ kind }: { kind?: "meeting" | "task" }) => (
  <ul className="flex flex-col gap-4">
    {feed
      .filter((item) => !kind || item.kind === kind)
      .map((item) => (
        <li key={item.who + item.time} className="flex gap-3">
          <BoringAvatar name={item.who} size={32} />
          <div className="min-w-0 text-sm">
            <p>
              <span className="font-medium">{item.who}</span>{" "}
              <span className="text-muted-foreground">{item.text}</span>
            </p>
            <p className="mt-1 inline-flex rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground">
              {item.detail}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{item.time}</p>
          </div>
        </li>
      ))}
  </ul>
);

const TransactionList = ({
  rows,
}: {
  rows: readonly {
    amount: string;
    date: string;
    id: string;
    note: string;
    title: string;
  }[];
}) => (
  <ul className="divide-y divide-border">
    {rows.map((row) => (
      <li key={row.id} className="flex items-center gap-3 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{row.title}</p>
          <p className="truncate text-xs text-muted-foreground">{row.note}</p>
        </div>
        <div className="text-right text-sm">
          <Money
            amount={row.amount}
            currency="USD"
            locale="en-US"
            className="font-medium"
          />
          <p className="text-xs text-muted-foreground">{row.date}</p>
        </div>
      </li>
    ))}
  </ul>
);

export const ApplicationPreview = () => {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      mine: false,
      text: "Hey! Did you get a chance to look at the Q4 campaign deck I sent yesterday?",
      time: "8:56 AM",
    },
    {
      id: 2,
      mine: true,
      text: "Give me 30-40 min and I'll go through it properly.",
      time: "9:01 AM",
    },
  ]);
  const send = () => {
    const text = draft.trim();
    if (!text) {
      return;
    }
    setMessages((current) => [
      ...current,
      { id: current.length + 1, mine: true, text, time: "Now" },
    ]);
    setDraft("");
  };

  return (
    <PageContainer className="grid gap-4 lg:grid-cols-3">
      <div className="flex flex-col gap-4 lg:col-span-2">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tickers.map((ticker) => (
            <Frame key={ticker.name} dense>
              <FramePanel className="flex flex-col gap-1 p-3">
                <div className="flex items-center gap-2">
                  <BoringAvatar name={ticker.name} size={20} variant="marble" />
                  <span className="text-xs font-medium text-muted-foreground">
                    {ticker.name}
                  </span>
                </div>
                <Money
                  amount={String(ticker.price)}
                  currency="USD"
                  locale="en-US"
                  className="text-base font-semibold"
                />
                <Badge
                  variant={
                    ticker.change >= 0 ? "success-light" : "destructive-light"
                  }
                  size="sm"
                  className="w-fit"
                >
                  {ticker.change >= 0 ? "+" : ""}
                  {ticker.change}%
                </Badge>
              </FramePanel>
            </Frame>
          ))}
        </div>
        <Frame>
          <FrameHeader>
            <FrameTitle>Stock market</FrameTitle>
            <FrameDescription>Shadcn Inc. (SDCN)</FrameDescription>
          </FrameHeader>
          <FramePanel>
            <Tabs
              aria-label="Range"
              variant="segmented"
              size="sm"
              defaultValue="1M"
              items={(["1W", "1M", "1Y"] as const).map((range) => ({
                content: (
                  <div className="pt-4">
                    <p className="text-2xl font-semibold tabular-nums">
                      $120,748.00
                    </p>
                    <p className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <ArrowUpIcon className="size-3.5" aria-hidden="true" />{" "}
                      +1.25% this period
                    </p>
                    <AreaTrend
                      data={ranges[range]}
                      label={`SDCN price, ${range}`}
                      formatValue={(value) =>
                        `$${value.toLocaleString("en-US")}`
                      }
                      height={220}
                    />
                  </div>
                ),
                label: range,
                value: range,
              }))}
            />
          </FramePanel>
        </Frame>
        <Frame>
          <FrameHeader>
            <FrameTitle>Transactions</FrameTitle>
          </FrameHeader>
          <FramePanel>
            <Tabs
              aria-label="Transaction status"
              variant="underline"
              size="sm"
              defaultValue="completed"
              items={(["completed", "pending", "cancelled"] as const).map(
                (status) => ({
                  content: <TransactionList rows={transactions[status]} />,
                  label: status[0].toUpperCase() + status.slice(1),
                  value: status,
                })
              )}
            />
          </FramePanel>
        </Frame>
      </div>
      <div className="flex flex-col gap-4">
        <Frame>
          <FrameHeader>
            <FrameTitle>Activity</FrameTitle>
          </FrameHeader>
          <FramePanel>
            <Tabs
              aria-label="Activity filter"
              variant="pill"
              size="sm"
              defaultValue="all"
              items={[
                {
                  content: (
                    <div className="pt-4">
                      <FeedList />
                    </div>
                  ),
                  label: "All",
                  value: "all",
                },
                {
                  content: (
                    <div className="pt-4">
                      <FeedList kind="task" />
                    </div>
                  ),
                  label: "Tasks",
                  value: "tasks",
                },
                {
                  content: (
                    <div className="pt-4">
                      <FeedList kind="meeting" />
                    </div>
                  ),
                  label: "Meetings",
                  value: "meetings",
                },
              ]}
            />
          </FramePanel>
        </Frame>
        <Frame>
          <FrameHeader className="flex-row items-center gap-3">
            <BoringAvatar name="Alex Rivera" size={32} />
            <div className="min-w-0 flex-1">
              <FrameTitle>Alex Rivera</FrameTitle>
              <FrameDescription>Online</FrameDescription>
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Call">
              <PhoneIcon aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Video call">
              <VideoIcon aria-hidden="true" />
            </Button>
          </FrameHeader>
          <FramePanel className="flex flex-col gap-3">
            <ul className="flex flex-col gap-2" aria-label="Messages">
              {messages.map((message) => (
                <li
                  key={message.id}
                  className={
                    message.mine
                      ? "ml-8 self-end rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
                      : "mr-8 self-start rounded-lg bg-muted px-3 py-2 text-sm"
                  }
                >
                  {message.text}
                  <span className="mt-1 block text-[0.65rem] opacity-70">
                    {message.time}
                  </span>
                </li>
              ))}
            </ul>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <Input
                aria-label="Message"
                placeholder="Write a message…"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <Button type="submit" size="icon" aria-label="Send message">
                <SendIcon aria-hidden="true" />
              </Button>
            </form>
          </FramePanel>
        </Frame>
      </div>
    </PageContainer>
  );
};
