"use client";
/* eslint-disable sort-keys -- sample data is easier to read in domain order */

import {
  ArchiveIcon,
  FileTextIcon,
  InboxIcon,
  MoreHorizontalIcon,
  ReplyIcon,
  SendIcon,
  Trash2Icon,
} from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell } from "@/registry/new-york/app-shell";
import { Badge } from "@/registry/new-york/badge";
import { BoringAvatar } from "@/registry/new-york/boring-avatar";
import { Button } from "@/registry/new-york/button";
import { Dropdown } from "@/registry/new-york/dropdown";
import { InputSearch } from "@/registry/new-york/input-search";
import { Tabs } from "@/registry/new-york/tabs";
import { TextArea } from "@/registry/new-york/textarea";

interface Mail {
  body: string[];
  from: string;
  id: string;
  label: "personal" | "team" | "work";
  subject: string;
  time: string;
  unread: boolean;
}

const mails: readonly Mail[] = [
  {
    id: "m1",
    from: "Grace Hopper",
    subject: "Q4 campaign deck",
    time: "9:12 AM",
    unread: true,
    label: "work",
    body: [
      "Hi team,",
      "I attached the Q4 campaign deck. Could you review slides 6 to 12 before Friday? The budget numbers on slide 9 still need a second pair of eyes.",
      "Thanks,",
      "Grace",
    ],
  },
  {
    id: "m2",
    from: "Alan Turing",
    subject: "Re: Release checklist",
    time: "Yesterday",
    unread: true,
    label: "team",
    body: [
      "All blocking items are closed.",
      "I'd like to cut the release tomorrow morning if nobody objects. Changelog is in the shared doc.",
      "Alan",
    ],
  },
  {
    id: "m3",
    from: "Katherine Johnson",
    subject: "Lunch on Thursday?",
    time: "Yesterday",
    unread: false,
    label: "personal",
    body: [
      "Are you free for lunch on Thursday? The new place near the station has a good set menu.",
      "Katherine",
    ],
  },
  {
    id: "m4",
    from: "Linus Pauling",
    subject: "Invoice INV-4421 paid",
    time: "Mon",
    unread: false,
    label: "work",
    body: [
      "Your payment of $1,250.00 for invoice INV-4421 was received. A receipt is attached to this message.",
      "Linus",
    ],
  },
  {
    id: "m5",
    from: "Ada Lovelace",
    subject: "Notes from the architecture review",
    time: "Mon",
    unread: false,
    label: "team",
    body: [
      "Summary of decisions:",
      "1. Keep the registry framework-independent.",
      "2. Ship stories as a separate item.",
      "3. Document migration for breaking changes.",
      "Ada",
    ],
  },
];

const folders = [
  { icon: <InboxIcon />, id: "inbox", label: "Inbox" },
  { icon: <FileTextIcon />, id: "drafts", label: "Drafts" },
  { icon: <SendIcon />, id: "sent", label: "Sent" },
  { icon: <ArchiveIcon />, id: "archive", label: "Archive" },
  { icon: <Trash2Icon />, id: "trash", label: "Trash" },
];

const labelVariant = {
  personal: "info-light",
  team: "primary-light",
  work: "outline",
} as const;

export const MailPreview = ({ embedded = false }: { embedded?: boolean }) => {
  const [folder, setFolder] = useState("inbox");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [selected, setSelected] = useState("m1");
  const [read, setRead] = useState<ReadonlySet<string>>(new Set(["m1"]));
  const [reply, setReply] = useState("");
  const [sent, setSent] = useState(false);

  const visible = useMemo(
    () =>
      folder === "inbox"
        ? mails.filter(
            (mail) =>
              (filter === "all" || (mail.unread && !read.has(mail.id))) &&
              `${mail.from} ${mail.subject}`
                .toLowerCase()
                .includes(query.trim().toLowerCase())
          )
        : [],
    [folder, query, filter, read]
  );
  const mail = mails.find((item) => item.id === selected) ?? mails[0];

  const open = (id: string) => {
    setSelected(id);
    setRead((current) => new Set(current).add(id));
    setSent(false);
  };

  return (
    <div
      className={
        embedded
          ? "h-[44rem]"
          : "h-[calc(100svh-var(--header-height)-3rem)] min-h-[40rem] px-2 pb-2"
      }
    >
      <AppShell
        brand={{ icon: <InboxIcon />, name: "Mail" }}
        navigation={folders.map((item) => ({
          ...item,
          active: item.id === folder,
          onClick: () => setFolder(item.id),
        }))}
        showHeader={false}
        inset
        className="h-full min-h-0 rounded-xl border border-border md:h-full [&_[data-slot=app-shell-sidebar]]:h-full [&_[data-slot=app-shell-main]]:overflow-hidden"
      >
        <div className="grid h-full min-h-0 md:grid-cols-[22rem_1fr]">
          <section
            aria-label="Messages"
            className="flex min-h-0 flex-col border-b border-border md:border-r md:border-b-0"
          >
            <div className="flex flex-col gap-3 border-b border-border p-3">
              <h1 className="text-lg font-semibold">Inbox</h1>
              <InputSearch
                aria-label="Search mail"
                placeholder="Search mail"
                clearable
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <Tabs
                aria-label="Filter"
                variant="segmented"
                size="sm"
                value={filter}
                onValueChange={(value) =>
                  setFilter((value as "all" | "unread") ?? "all")
                }
                items={[
                  { content: null, label: "All mail", value: "all" },
                  { content: null, label: "Unread", value: "unread" },
                ]}
              />
            </div>
            <ul className="min-h-0 flex-1 overflow-y-auto">
              {visible.length === 0 && (
                <li className="p-6 text-center text-sm text-muted-foreground">
                  {folder === "inbox"
                    ? "No messages match."
                    : "This folder is empty."}
                </li>
              )}
              {visible.map((item) => {
                const isUnread = item.unread && !read.has(item.id);
                return (
                  <li key={item.id} className="border-b border-border">
                    <button
                      type="button"
                      aria-current={item.id === mail.id}
                      onClick={() => open(item.id)}
                      className="flex w-full cursor-pointer flex-col gap-1 p-3 text-left transition-colors hover:bg-accent aria-[current=true]:bg-accent"
                    >
                      <span className="flex items-center gap-2 text-sm">
                        {isUnread && (
                          <span
                            className="size-2 rounded-full bg-primary"
                            aria-label="Unread"
                          />
                        )}
                        <span
                          className={isUnread ? "font-semibold" : "font-medium"}
                        >
                          {item.from}
                        </span>
                        <span className="ml-auto text-xs text-muted-foreground">
                          {item.time}
                        </span>
                      </span>
                      <span className="truncate text-sm">{item.subject}</span>
                      <span className="line-clamp-2 text-xs text-muted-foreground">
                        {item.body[0]} {item.body[1]}
                      </span>
                      <Badge
                        variant={labelVariant[item.label]}
                        size="sm"
                        className="mt-1 w-fit capitalize"
                      >
                        {item.label}
                      </Badge>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
          <article
            aria-label="Message"
            className="flex min-h-0 flex-col overflow-y-auto"
          >
            <header className="flex items-center gap-3 border-b border-border p-4">
              <BoringAvatar name={mail.from} size={40} />
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-semibold">
                  {mail.subject}
                </h2>
                <p className="truncate text-sm text-muted-foreground">
                  {mail.from} · {mail.time}
                </p>
              </div>
              <Button variant="ghost" size="icon" aria-label="Archive">
                <ArchiveIcon aria-hidden="true" />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Delete">
                <Trash2Icon aria-hidden="true" />
              </Button>
              <Dropdown
                trigger={
                  <Button variant="ghost" size="icon" aria-label="More actions">
                    <MoreHorizontalIcon aria-hidden="true" />
                  </Button>
                }
                items={[
                  { id: "unread", label: "Mark as unread" },
                  { id: "forward", label: "Forward" },
                  { id: "sep", type: "separator" },
                  { id: "spam", label: "Report spam", variant: "destructive" },
                ]}
              />
            </header>
            <div className="flex flex-col gap-3 p-4 text-sm leading-relaxed">
              {mail.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <form
              className="mt-auto flex flex-col gap-3 border-t border-border p-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (reply.trim()) {
                  setSent(true);
                  setReply("");
                }
              }}
            >
              <TextArea
                aria-label={`Reply to ${mail.from}`}
                placeholder={`Reply to ${mail.from}…`}
                rows={3}
                value={reply}
                onChange={(event) => {
                  setReply(event.target.value);
                  setSent(false);
                }}
              />
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground" role="status">
                  {sent ? "Reply sent." : ""}
                </p>
                <Button type="submit">
                  <ReplyIcon aria-hidden="true" /> Send reply
                </Button>
              </div>
            </form>
          </article>
        </div>
      </AppShell>
    </div>
  );
};
