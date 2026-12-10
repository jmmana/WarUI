import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A03-F10',
  'Roving focus option for the bar',
  'Offers either a single tab stop with arrow keys or every item in the tab order, chosen by the host to suit audiences, with the same visual cues. Switching does not lose focus.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      for (const r of [true, false])
        button(`roving ${r}`, async () => {
          s.roving = r;
          await s.updateComplete;
          log(
            `roving ${r}: tabindex ${[...s.shadowRoot!.querySelectorAll<HTMLElement>('.items .item')].map((i) => i.tabIndex).join(',')}`,
          );
        });
    },
    code: "for (const r of [true, false]) button(`roving ${r}`, async () => { s.roving = r; await s.updateComplete; log(`roving ${r}: tabindex ${[...s.shadowRoot!.querySelectorAll<HTMLElement>('.items .item')].map((i) => i.tabIndex).join(',')}`); });",
  },
);
