import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F02',
  'Large data sets',
  'One hundred thousand entries stay usable with virtual rendering.',
  {
    setup: async ({ d, log, button }) => {
      d.virtual = true;
      d.searchable = true;
      d.maxHeight = 240;
      d.items = Array.from({ length: 100000 }, (_, i) => ({
        id: `p${i}`,
        label: `Part ${i + 1}`,
      }));
      button('Measure opening', async () => {
        const start = performance.now();
        await d.show();
        log(
          `opened in ${Math.round(performance.now() - start)} ms, ${d.shadowRoot?.querySelectorAll('[part~="item"]').length} rows in DOM`,
        );
      });
    },
    code: "d.virtual = true;\nd.searchable = true;\nd.maxHeight = 240;\nd.items = Array.from({ length: 100000 }, (_, i) => ({ id: `p${i}`, label: `Part ${i + 1}` }));\nbutton('Measure opening', async () => { const start = performance.now(); await d.show(); log(`opened in ${Math.round(performance.now() - start)} ms, ${d.shadowRoot?.querySelectorAll('[part~=\"item\"]').length} rows in DOM`); });",
  },
);
