import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F08',
  'Empty state slot (slot="empty") & skeleton loading state (loading="true")',
  'loading shows a skeleton and an empty carousel shows the empty slot.',
  {
    setup: ({ s, log, button, el }) => {
      const slides = [...s.children];
      button('Loading', () => {
        s.loading = true;
        log('loading true');
      });
      button('Empty', () => {
        s.loading = false;
        s.replaceChildren(el('p', 'No photos yet', { slot: 'empty' }));
        log('no slides');
      });
      button('Loaded', () => {
        s.loading = false;
        s.replaceChildren(...slides);
        log(`${slides.length} slides`);
      });
    },
    code: "const slides = [...s.children];\nbutton('Loading', () => { s.loading = true; log('loading true'); });\nbutton('Empty', () => { s.loading = false; s.replaceChildren(el('p', 'No photos yet', { slot: 'empty' })); log('no slides'); });\nbutton('Loaded', () => { s.loading = false; s.replaceChildren(...slides); log(`${slides.length} slides`); });",
  },
);
