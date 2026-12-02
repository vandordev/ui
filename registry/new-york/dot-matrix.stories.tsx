import type { Meta, StoryObj } from "@storybook/react";

import { DotMatrix } from "./dot-matrix";

const meta = {
  argTypes: {
    baseColor: { control: "color" },
    children: { control: false },
    dotScale: { control: { max: 0.65, min: 0.18, step: 0.02, type: "range" } },
    interactive: { control: "boolean" },
    pulseColor: { control: "color" },
    spacing: { control: { max: 44, min: 16, step: 2, type: "range" } },
    speed: { control: { max: 1, min: 0.05, step: 0.05, type: "range" } },
    surface: {
      control: "select",
      options: ["auto", "light", "dark"],
    },
  },
  args: {
    dotScale: 0.34,
    interactive: true,
    spacing: 26,
    speed: 0.35,
    surface: "auto",
  },
  component: DotMatrix,
  parameters: { layout: "padded" },
  title: "Vandor UI/Dot Matrix",
} satisfies Meta<typeof DotMatrix>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: ({ className, ...args }) => (
    <DotMatrix
      {...args}
      className={["min-h-72 w-full rounded-xl border border-border", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Dot Matrix Pulse
        </h2>
        <p className="mt-2 max-w-md text-sm opacity-75">
          Anti-aliased SDF dot grid modulated by Simplex waves and pointer
          proximity.
        </p>
      </div>
    </DotMatrix>
  ),
};

export const MonochromeSurfaces: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <DotMatrix
        surface="light"
        spacing={22}
        className="min-h-56 rounded-xl border border-border"
      >
        <div className="flex min-h-56 flex-col justify-end p-6">
          <h3 className="text-base font-semibold">Light Surface</h3>
          <p className="mt-1 text-sm opacity-75">
            Locked monochrome light dot matrix.
          </p>
        </div>
      </DotMatrix>
      <DotMatrix
        surface="dark"
        spacing={22}
        className="min-h-56 rounded-xl border border-border"
      >
        <div className="flex min-h-56 flex-col justify-end p-6">
          <h3 className="text-base font-semibold">Dark Surface</h3>
          <p className="mt-1 text-sm opacity-75">
            Locked monochrome dark dot matrix.
          </p>
        </div>
      </DotMatrix>
    </div>
  ),
};
