import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F02',
  'Large menu rendering (100+ items) & smooth keyboard traversal',
  'Five hundred entries with search and a maximum height.',
  {
    setup: async ({ d, log, button }) => {
      d.searchable = true;
      d.maxHeight = 240;
      d.items = Array.from({ length: 500 }, (_, i) => ({
        id: `i${i}`,
        label: `Entry ${i + 1}`,
      }));
      button('Open and time it', async () => {
        const start = performance.now();
        await d.show();
        log(`opened in ${Math.round(performance.now() - start)} ms`);
      });
    },
    code: "d.searchable = true;\nd.maxHeight = 240;\nd.items = Array.from({ length: 500 }, (_, i) => ({ id: `i${i}`, label: `Entry ${i + 1}` }));\nbutton('Open and time it', async () => { const start = performance.now(); await d.show(); log(`opened in ${Math.round(performance.now() - start)} ms`); });",
  },
);
