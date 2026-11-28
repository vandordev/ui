"use client";
/* eslint-disable jsx-a11y/label-has-associated-control -- Checkbox, Switch and RadioGroupItem render a native input inside the enclosing label. */

import { CheckIcon } from "lucide-react";

import { people } from "@/components/preview/preview-data";
import { Badge } from "@/registry/new-york/badge";
import { BoringAvatar } from "@/registry/new-york/boring-avatar";
import { Button } from "@/registry/new-york/button";
import { Checkbox } from "@/registry/new-york/checkbox";
import { CopyableId } from "@/registry/new-york/copyable-id";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/new-york/frame";
import { Input } from "@/registry/new-york/input";
import { InputPassword } from "@/registry/new-york/input-password";
import { JsonView } from "@/registry/new-york/json-view";
import { Money } from "@/registry/new-york/money";
import { PageContainer } from "@/registry/new-york/page-container";
import { PageHeader } from "@/registry/new-york/page-header";
import { QrCode } from "@/registry/new-york/qr-code";
import { RadioGroup, RadioGroupItem } from "@/registry/new-york/radio-group";
import { Select } from "@/registry/new-york/select";
import { Switch } from "@/registry/new-york/switch";
import { TextArea } from "@/registry/new-york/textarea";

const CardShell = ({
  children,
  description,
  footer,
  title,
}: {
  children: React.ReactNode;
  description?: string;
  footer?: React.ReactNode;
  title: string;
}) => (
  <Frame className="break-inside-avoid">
    <FrameHeader>
      <FrameTitle>{title}</FrameTitle>
      {description && <FrameDescription>{description}</FrameDescription>}
    </FrameHeader>
    <FramePanel className="flex flex-col gap-4">{children}</FramePanel>
    {footer && <FrameFooter>{footer}</FrameFooter>}
  </Frame>
);

const roles = [
  { label: "Owner", value: "owner" },
  { label: "Admin", value: "admin" },
  { label: "Member", value: "member" },
];

const features = ["Unlimited projects", "Priority support", "Audit log", "SSO"];

export const CardsPreview = () => (
  <PageContainer className="flex flex-col gap-6">
    <PageHeader
      title="Cards"
      description="Forms, settings, lists and developer tools composed from Vandor UI."
    />
    <div className="gap-4 space-y-4 md:columns-2 xl:columns-3">
      <CardShell
        title="Create an account"
        description="Enter your details to get started."
        footer={<Button className="w-full">Create account</Button>}
      >
        <Input label="Full name" autoComplete="name" />
        <Input label="Email" type="email" autoComplete="email" />
        <InputPassword label="Password" autoComplete="new-password" />
        <label className="flex items-center gap-3 text-sm">
          <Checkbox />I agree to the terms of service
        </label>
      </CardShell>

      <CardShell
        title="Payment method"
        description="Choose how you want to pay."
        footer={
          <div className="flex w-full justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button>Continue</Button>
          </div>
        }
      >
        <RadioGroup aria-label="Payment method" defaultValue="card">
          {[
            ["card", "Credit card"],
            ["bank", "Bank transfer"],
            ["qris", "QRIS"],
          ].map(([value, label]) => (
            <label key={value} className="flex items-center gap-3 text-sm">
              <RadioGroupItem value={value} />
              {label}
            </label>
          ))}
        </RadioGroup>
        <Select
          label="Billing country"
          defaultValue="us"
          data={[
            { label: "United States", value: "us" },
            { label: "Indonesia", value: "id" },
            { label: "Germany", value: "de" },
          ]}
        />
      </CardShell>

      <CardShell
        title="Notifications"
        description="Choose what you want to hear about."
      >
        {[
          ["Payment succeeded", true],
          ["Payment failed", true],
          ["Weekly summary", false],
          ["Product updates", false],
        ].map(([label, on]) => (
          <label
            key={String(label)}
            className="flex items-center justify-between gap-3 text-sm"
          >
            {label}
            <Switch defaultChecked={Boolean(on)} aria-label={String(label)} />
          </label>
        ))}
      </CardShell>

      <CardShell
        title="Team members"
        description="People with access to this workspace."
      >
        <ul className="flex flex-col gap-3">
          {people.slice(0, 3).map((person, index) => (
            <li key={person.email} className="flex items-center gap-3">
              <BoringAvatar name={person.name} size={36} />
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium">{person.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {person.email}
                </p>
              </div>
              <Select
                aria-label={`Role for ${person.name}`}
                defaultValue={roles[index].value}
                data={roles}
                size="sm"
                className="w-28"
              />
            </li>
          ))}
        </ul>
      </CardShell>

      <Frame className="break-inside-avoid">
        <FrameHeader>
          <div className="flex items-center justify-between">
            <FrameTitle>Team plan</FrameTitle>
            <Badge variant="primary-light" size="sm">
              Popular
            </Badge>
          </div>
          <FrameDescription>For growing teams.</FrameDescription>
        </FrameHeader>
        <FramePanel className="flex flex-col gap-4">
          <p className="text-3xl font-semibold">
            <Money amount="4900" currency="USD" locale="en-US" />
            <span className="text-sm font-normal text-muted-foreground">
              {" "}
              / month
            </span>
          </p>
          <ul className="flex flex-col gap-2 text-sm">
            {features.map((feature) => (
              <li key={feature} className="flex items-center gap-2">
                <CheckIcon
                  className="size-4 text-success-text"
                  aria-hidden="true"
                />
                {feature}
              </li>
            ))}
          </ul>
        </FramePanel>
        <FrameFooter>
          <Button className="w-full">Upgrade</Button>
        </FrameFooter>
      </Frame>

      <CardShell
        title="Report an issue"
        description="What area are you having problems with?"
        footer={
          <div className="flex w-full justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button>Submit</Button>
          </div>
        }
      >
        <Select
          label="Area"
          defaultValue="billing"
          data={[
            { label: "Billing", value: "billing" },
            { label: "Team", value: "team" },
            { label: "API", value: "api" },
          ]}
        />
        <Input label="Subject" />
        <TextArea
          aria-label="Description"
          placeholder="Describe the issue"
          rows={4}
        />
      </CardShell>

      <CardShell
        title="Developers"
        description="Identifiers and the latest webhook."
      >
        <div className="flex flex-col gap-2 text-sm">
          <span className="text-muted-foreground">API key ID</span>
          <CopyableId
            value="key_01HZX9KQ3M7V2T8R4N6P"
            label="API key ID"
            truncate="middle"
          />
        </div>
        <JsonView
          label="Latest webhook"
          maxHeight={140}
          value={{
            data: {
              amount: 125_000,
              currency: "USD",
              id: "pay_01HZX9",
              status: "paid",
            },
            id: "evt_01HZXA",
            type: "payment.succeeded",
          }}
        />
      </CardShell>

      <CardShell title="Pay by QR" description="Scan to pay invoice 2041.">
        <div className="flex justify-center">
          <QrCode
            value="https://example.com/pay/inv_2041"
            label="QR code that opens the payment page for invoice 2041"
            className="h-auto w-full max-w-44 rounded-md"
          />
        </div>
      </CardShell>

      <CardShell
        title="Cookie settings"
        description="Manage your cookie preferences."
        footer={
          <Button variant="outline" className="w-full">
            Save preferences
          </Button>
        }
      >
        {[
          ["Strictly necessary", true, true],
          ["Analytics", false, false],
          ["Marketing", false, false],
        ].map(([label, on, locked]) => (
          <label
            key={String(label)}
            className="flex items-center justify-between gap-3 text-sm"
          >
            {label}
            <Switch
              defaultChecked={Boolean(on)}
              disabled={Boolean(locked)}
              aria-label={String(label)}
            />
          </label>
        ))}
      </CardShell>
    </div>
  </PageContainer>
);
