import type { Meta, StoryObj } from "@storybook/react";

import { JsonView } from "./json-view";

const meta = {
  args: {
    label: "Webhook payload",
    value: {
      amount: "125000000",
      currency: "IDR",
      id: "evt_01",
      metadata: null,
      type: "payment.succeeded",
    },
  },
  component: JsonView,
  decorators: [
    (Story) => (
      <div className="w-[28rem] max-w-full">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: "centered" },
  title: "Vandor UI/JSON View",
} satisfies Meta<typeof JsonView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Short: Story = {};
export const LongCollapsed: Story = {
  args: {
    value: {
      items: Array.from({ length: 30 }, (_, index) => ({
        amount: String(index * 1000),
        index,
        name: `Item ${index + 1}`,
      })),
    },
  },
};
export const WideLine: Story = {
  args: { value: { description: "x".repeat(200) } },
};
export const Primitive: Story = { args: { value: null } };
