import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A07-F07',
  'Accessible pagination controls (tablist/tab pattern vs. button group)',
  'Dots are a labelled button group with aria-current; tabs follow the tablist pattern with roving focus.',
  {
    setup: ({ s, log, button }) => {
      const report = () => {
        const nav = s.shadowRoot!.querySelector('.pages')!;
        const items = [...nav.querySelectorAll('button')];
        log(
          `${nav.getAttribute('role')}: ${items.map((b) => b.getAttribute('aria-current') ?? b.getAttribute('aria-selected')).join(' ')}`,
        );
      };
      button('Button group', async () => {
        s.pagination = 'bullets';
        await s.updateComplete;
        report();
      });
      button('Tabs', async () => {
        s.pagination = 'tabs';
        await s.updateComplete;
        report();
      });
    },
    code: "const report = () => { const nav = s.shadowRoot!.querySelector('.pages')!; const items = [...nav.querySelectorAll('button')]; log(`${nav.getAttribute('role')}: ${items.map((b) => b.getAttribute('aria-current') ?? b.getAttribute('aria-selected')).join(' ')}`); };\nbutton('Button group', async () => { s.pagination = 'bullets'; await s.updateComplete; report(); });\nbutton('Tabs', async () => { s.pagination = 'tabs'; await s.updateComplete; report(); });",
  },
);
