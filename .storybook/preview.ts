import type { Preview } from "@storybook/react-vite";

import "../styles/globals.css";

const preview: Preview = {
  decorators: [
    (Story, { globals }) => {
      document.documentElement.classList.toggle(
        "dark",
        globals.theme === "dark"
      );
      return Story();
    },
  ],
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: { dynamicTitle: true, icon: "mirror", items: ["light", "dark"] },
    },
  },
  initialGlobals: { theme: "light" },
  parameters: { layout: "centered" },
};

export default preview;
