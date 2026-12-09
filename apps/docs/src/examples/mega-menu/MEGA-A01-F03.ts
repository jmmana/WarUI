import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A01-F03',
  'Section headings and link groups',
  'Groups links under headings with optional see-all links, icons and descriptions, so large lists remain scannable. Headings can be links.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.open('products');
      button('Read headings and links', async () => {
        await s.updateComplete;
        log(
          [...s.shadowRoot!.querySelectorAll('.panel section')]
            .map(
              (g) =>
                `${g.querySelector('h3')?.textContent}: ${[...g.querySelectorAll('.link')].map((l) => l.textContent?.trim().split(' ')[0]).join(', ')}`,
            )
            .join(' | '),
        );
      });
    },
    code: "s.open('products');\nbutton('Read headings and links', async () => { await s.updateComplete; log([...s.shadowRoot!.querySelectorAll('.panel section')].map((g) => `${g.querySelector('h3')?.textContent}: ${[...g.querySelectorAll('.link')].map((l) => l.textContent?.trim().split(' ')[0]).join(', ')}`).join(' | ')); });",
  },
);
