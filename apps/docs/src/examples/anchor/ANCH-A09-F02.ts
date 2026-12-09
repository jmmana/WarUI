import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F02',
  'Large data sets',
  'Ten thousand links with a windowed list.',
  {
    setup: ({ d, log, button }) => {
      d.virtual = true;
      d.spy = false;
      d.items = Array.from({ length: 10000 }, (_, i) => ({
        id: `s${i}`,
        label: `Section ${i + 1}`,
      }));
      button('Count', () =>
        log(`${d.diagnostics().rendered} of 10000 in the DOM`),
      );
    },
    code: "d.virtual = true;\nd.spy = false;\nd.items = Array.from({ length: 10000 }, (_, i) => ({ id: `s${i}`, label: `Section ${i + 1}` }));\nbutton('Count', () => log(`${d.diagnostics().rendered} of 10000 in the DOM`));",
  },
);
