import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F11',
  'Virtualised menus',
  'Ten thousand entries, of which only the visible ones are in the DOM.',
  {
    setup: async ({ d, log, button }) => {
      d.virtual = true;
      d.maxHeight = 240;
      d.items = Array.from({ length: 10000 }, (_, i) => ({
        id: `r${i}`,
        label: `Record ${i + 1}`,
      }));
      button('Count rendered rows', async () => {
        await d.show();
        log(
          `rows in DOM: ${d.shadowRoot?.querySelectorAll('[part~="item"]').length} of 10000`,
        );
      });
    },
    code: "d.virtual = true;\nd.maxHeight = 240;\nd.items = Array.from({ length: 10000 }, (_, i) => ({ id: `r${i}`, label: `Record ${i + 1}` }));\nbutton('Count rendered rows', async () => { await d.show(); log(`rows in DOM: ${d.shadowRoot?.querySelectorAll('[part~=\"item\"]').length} of 10000`); });",
  },
);
