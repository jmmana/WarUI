import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F09',
  'Footer and utility rows in panels',
  'Adds a bottom row with common links, such as view all or contact, and a top row with search or tabs, inside each panel. Rows are optional and consistent.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Read the footer row', async () => {
        await s.updateComplete;
        log(
          [...s.shadowRoot!.querySelectorAll('.footer .link')]
            .map((l) => l.textContent?.trim())
            .join(' | '),
        );
      });
    },
    code: "s.open('products');\nbutton('Read the footer row', async () => { await s.updateComplete; log([...s.shadowRoot!.querySelectorAll('.footer .link')].map((l) => l.textContent?.trim()).join(' | ')); });",
  },
);
