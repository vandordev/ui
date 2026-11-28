import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/vite";

// Local development only: renders the registry component stories.
const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../registry/new-york/*.stories.tsx"],
  viteFinal: (viteConfig) => ({
    ...viteConfig,
    plugins: [...(viteConfig.plugins ?? []), tailwindcss()],
    resolve: {
      ...viteConfig.resolve,
      alias: { "@": fileURLToPath(new URL("..", import.meta.url)) },
    },
  }),
};

export default config;
