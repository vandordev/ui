import type { Preview } from "@storybook/react-vite";

import "../styles/globals.css";

const preview: Preview = {
  decorators: [
    (Story, { globals }) => {
      document.documentElement.classList.toggle(
        "dark",
        globals.theme === "dark"
      );
      // The site layout owns the page background; in Storybook the canvas must follow the theme tokens.
      document.body.style.background = "var(--background)";
      document.body.style.color = "var(--foreground)";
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
  parameters: { backgrounds: { disabled: true }, layout: "centered" },
};

export default preview;
