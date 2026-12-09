import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A05-F10',
  'Text zoom (200%) and 320px mobile reflow resilience',
  'At 320px and 200% text nothing overflows sideways.',
  {
    setup: ({ s, log, button }) => {
      button('320px with 200% text', async () => {
        s.style.inlineSize = '320px';
        s.fontScale = 2;
        await new Promise((done) => setTimeout(done, 200));
        const base = s.shadowRoot!.querySelector<HTMLElement>('.root')!;
        log(`content ${base.scrollWidth}px in ${base.clientWidth}px`);
      });
      button('Reset', () => {
        s.style.inlineSize = '';
        s.fontScale = null;
      });
    },
    code: "button('320px with 200% text', async () => { s.style.inlineSize = '320px'; s.fontScale = 2; await new Promise((done) => setTimeout(done, 200)); const base = s.shadowRoot!.querySelector<HTMLElement>('.root')!; log(`content ${base.scrollWidth}px in ${base.clientWidth}px`); });\nbutton('Reset', () => { s.style.inlineSize = ''; s.fontScale = null; });",
  },
);
