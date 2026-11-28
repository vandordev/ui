import type { Meta, StoryObj } from "@storybook/react";

import { DisplayHeading } from "./display-heading";

const meta = {
  argTypes: { as: { control: "inline-radio", options: ["h1", "h2"] } },
  args: { children: "Sign in to your workspace" },
  component: DisplayHeading,
  parameters: { layout: "padded" },
  title: "Vandor UI/Display Heading",
} satisfies Meta<typeof DisplayHeading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const SecondLevel: Story = { args: { as: "h2" } };
export const LongContent: Story = {
  args: {
    children:
      "A very long heading that must never overflow a narrow screen, including averyveryverylongunbrokenwordwithoutanyspaces",
  },
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
};
