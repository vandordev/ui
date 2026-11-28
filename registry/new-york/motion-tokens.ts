// JS mirror of the --motion-* / --ease-* CSS variables (seconds), for Motion animations. Keep both in sync.
export const motionTokens = {
  base: 0.2,
  easeInOut: [0.65, 0, 0.35, 1],
  easeOut: [0.22, 1, 0.36, 1],
  fast: 0.12,
  slow: 0.32,
} as const;
