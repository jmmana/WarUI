import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import { megaPlainHtml } from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A04-F12',
  'Print and low-bandwidth rendering',
  'print-layout swaps the interactive bar for a plain nested list; the same list is available as markup without scripting.',
  {
    attributes: [['print-layout', true]],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      button('Show plain markup', () => {
        const html = megaPlainHtml(s.items);
        log(
          `${html.length} characters, links: ${(html.match(/<a /g) ?? []).length}`,
        );
      });
      button('Toggle print layout', () => {
        s.printLayout = !s.printLayout;
        log(`print-layout: ${s.printLayout}`);
      });
    },
    code: "button('Show plain markup', () => { const html = megaPlainHtml(s.items); log(`${html.length} characters, links: ${(html.match(/<a /g) ?? []).length}`); });\n      button('Toggle print layout', () => { s.printLayout = !s.printLayout; log(`print-layout: ${s.printLayout}`); });",
  },
);
