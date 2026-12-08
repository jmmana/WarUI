import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F11',
  'Large documents and virtualised lists',
  'A thousand links, of which only a window is in the DOM.',
  {
    setup: ({ d, log, button }) => {
      d.virtual = true;
      d.items = Array.from({ length: 1000 }, (_, i) => ({
        id: `s${i}`,
        label: `Section ${i + 1}`,
      }));
      button('Count rendered links', () =>
        log(`${d.diagnostics().rendered} of 1000 links in the DOM`),
      );
    },
    code: "d.virtual = true;\nd.items = Array.from({ length: 1000 }, (_, i) => ({ id: `s${i}`, label: `Section ${i + 1}` }));\nbutton('Count rendered links', () => log(`${d.diagnostics().rendered} of 1000 links in the DOM`));",
  },
);
