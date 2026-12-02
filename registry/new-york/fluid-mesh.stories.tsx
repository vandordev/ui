import type { Meta, StoryObj } from "@storybook/react";

import { FluidMesh } from "./fluid-mesh";

const meta = {
  argTypes: {
    baseColor: { control: "color" },
    children: { control: false },
    intensity: { control: { max: 1, min: 0.25, step: 0.05, type: "range" } },
    interactive: { control: "boolean" },
    primaryColor: { control: "color" },
    scale: { control: { max: 2.4, min: 0.7, step: 0.05, type: "range" } },
    secondaryColor: { control: "color" },
    speed: { control: { max: 0.25, min: 0.02, step: 0.01, type: "range" } },
    surface: {
      control: "select",
      options: ["auto", "light", "dark"],
    },
  },
  args: {
    intensity: 0.75,
    interactive: true,
    scale: 1.3,
    speed: 0.08,
    surface: "auto",
  },
  component: FluidMesh,
  parameters: { layout: "padded" },
  title: "Vandor UI/Fluid Mesh",
} satisfies Meta<typeof FluidMesh>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: ({ className, ...args }) => (
    <FluidMesh
      {...args}
      className={["min-h-72 w-full rounded-xl border border-border", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Fluid Mesh Aurora
        </h2>
        <p className="mt-2 max-w-md text-sm opacity-75">
          Domain-warped Simplex silk folds with screen-space dithering.
        </p>
      </div>
    </FluidMesh>
  ),
};

export const MonochromeSurfaces: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-4 md:grid-cols-2">
      <FluidMesh
        surface="light"
        intensity={0.85}
        className="min-h-56 rounded-xl border border-border"
      >
        <div className="flex min-h-56 flex-col justify-end p-6">
          <h3 className="text-base font-semibold">Light Surface</h3>
          <p className="mt-1 text-sm opacity-75">
            Locked monochrome light gradient folds.
          </p>
        </div>
      </FluidMesh>
      <FluidMesh
        surface="dark"
        intensity={0.85}
        className="min-h-56 rounded-xl border border-border"
      >
        <div className="flex min-h-56 flex-col justify-end p-6">
          <h3 className="text-base font-semibold">Dark Surface</h3>
          <p className="mt-1 text-sm opacity-75">
            Locked monochrome dark gradient folds.
          </p>
        </div>
      </FluidMesh>
    </div>
  ),
};
