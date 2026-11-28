// Test double for "motion/react": records the props each motion component receives so tests can
// assert press/transition contracts that server rendering drops.
const React = require("react");

const state = { calls: [], reducedMotion: false };
const motionProps = new Set([
  "animate",
  "exit",
  "initial",
  "transition",
  "whileFocus",
  "whileHover",
  "whileTap",
]);

const create = (Component) => (props) => {
  state.calls.push(props);
  const rest = Object.fromEntries(
    Object.entries(props).filter(([key]) => !motionProps.has(key))
  );
  return React.createElement(Component, rest);
};

module.exports = {
  AnimatePresence: ({ children }) => children,
  __motionStub: state,
  motion: new Proxy(
    { create },
    { get: (target, key) => target[key] ?? create(key) }
  ),
  useReducedMotion: () => state.reducedMotion,
};
