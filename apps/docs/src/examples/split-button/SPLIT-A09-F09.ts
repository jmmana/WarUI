import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  "SPLIT-A09-F09",
  "Safe fallback when floating/DOM measurement APIs are unavailable",
  "The menu still opens when a measurement API is missing.",
  {
    setup: async ({ d, log, button }) => {
      button('Open without ResizeObserver', async () => {
        const original = window.ResizeObserver;
        try {
          Object.assign(window, { ResizeObserver: undefined });
          log(`opened: ${await d.show()}`);
        } finally {
          Object.assign(window, { ResizeObserver: original });
        }
      });
    },
    code: "button('Open without ResizeObserver', async () => {\n  const original = window.ResizeObserver;\n  try {\n    Object.assign(window, { ResizeObserver: undefined });\n    log(`opened: ${await d.show()}`);\n  } finally {\n    Object.assign(window, { ResizeObserver: original });\n  }\n});",
  },
);
