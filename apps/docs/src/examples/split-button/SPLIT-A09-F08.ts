import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F08',
  'Batched ResizeObserver / scroll positioning without layout thrashing',
  'Positioning during scroll and resize is batched.',
  {
    setup: async ({ d, log, button }) => {
      d.closeOnOutside = false;
      button('Open and fire 50 scrolls', async () => {
        await d.show();
        const before = d.diagnostics().renders;
        for (let i = 0; i < 50; i += 1)
          window.dispatchEvent(new Event('scroll'));
        await new Promise(requestAnimationFrame);
        await d.updateComplete;
        log(`renders caused: ${d.diagnostics().renders - before}`);
      });
    },
    code: "d.closeOnOutside = false;\nbutton('Open and fire 50 scrolls', async () => {\n  await d.show();\n  const before = d.diagnostics().renders;\n  for (let i = 0; i < 50; i += 1) window.dispatchEvent(new Event('scroll'));\n  await new Promise(requestAnimationFrame);\n  await d.updateComplete;\n  log(`renders caused: ${d.diagnostics().renders - before}`);\n});",
  },
);
