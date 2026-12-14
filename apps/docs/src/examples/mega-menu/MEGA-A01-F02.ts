import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F02',
  'Multi-column panel layout',
  'Arranges panel content in columns with headings, link lists and spacing, with a grid that adapts to the panel width and supports uneven columns. Column count can be set.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      for (const n of [1, 2, 3, 4])
        button(`${n} columns`, async () => {
          s.columns = n;
          await s.updateComplete;
          log(
            `${n}: ` +
              getComputedStyle(s.shadowRoot!.querySelector('.body')!)
                .gridTemplateColumns,
          );
        });
    },
    code: "s.open('products');\nfor (const n of [1, 2, 3, 4]) button(`${n} columns`, async () => { s.columns = n; await s.updateComplete; log(`${n}: ` + getComputedStyle(s.shadowRoot!.querySelector('.body')!).gridTemplateColumns); });",
  },
);
