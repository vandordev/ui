import type { Meta, StoryObj } from "@storybook/react";

import { SimplexTopo } from "./simplex-topo";

const meta = {
  argTypes: {
    children: { control: false },
    interactive: { control: "boolean" },
    lineColor: { control: "color" },
    lineWidth: { control: { max: 2.5, min: 0.8, step: 0.1, type: "range" } },
    lines: { control: { max: 14, min: 4, step: 0.5, type: "range" } },
    opacity: { control: { max: 0.6, min: 0.1, step: 0.02, type: "range" } },
    position: { control: false },
    scale: { control: { max: 2.2, min: 0.6, step: 0.05, type: "range" } },
    speed: { control: { max: 0.2, min: 0.01, step: 0.01, type: "range" } },
    surface: {
      control: "select",
      options: ["auto", "light", "dark"],
    },
  },
  args: {
    interactive: true,
    lineWidth: 1.2,
    lines: 7.5,
    opacity: 0.28,
    position: "absolute",
    scale: 1.15,
    speed: 0.05,
    surface: "auto",
  },
  component: SimplexTopo,
  parameters: { layout: "padded" },
  title: "Vandor UI/Simplex Topo",
} satisfies Meta<typeof SimplexTopo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: ({ className, ...args }) => (
    <SimplexTopo
      {...args}
      className={["min-h-72 w-full rounded-xl border border-border", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Simplex Contours
        </h2>
        <p className="mt-2 max-w-md text-sm opacity-75">
          Two-octave GPU 3D Simplex contour lines synced to monochrome tokens.
        </p>
      </div>
    </SimplexTopo>
  ),
};

export const MonochromeSurfaces: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <SimplexTopo
        surface="light"
        lines={9}
        className="min-h-56 rounded-xl border border-border"
      >
        <div className="flex min-h-56 flex-col justify-end p-6">
          <h3 className="text-base font-semibold">Light Surface</h3>
          <p className="mt-1 text-sm opacity-75">
            Locked monochrome light palette.
          </p>
        </div>
      </SimplexTopo>
      <SimplexTopo
        surface="dark"
        lines={9}
        className="min-h-56 rounded-xl border border-border"
      >
        <div className="flex min-h-56 flex-col justify-end p-6">
          <h3 className="text-base font-semibold">Dark Surface</h3>
          <p className="mt-1 text-sm opacity-75">
            Locked monochrome dark palette.
          </p>
        </div>
      </SimplexTopo>
    </div>
  ),
};
