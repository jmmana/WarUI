import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F07',
  'Fault-tolerant broken image fallback & empty-state slot (slot="empty", fallbackSrc)',
  'A broken picture is replaced by fallbackSrc and reported; with no slides the empty slot shows.',
  {
    setup: async ({ s, log, button, el }) => {
      const { picture } = await import('../../lib/lightbox-example.js');
      s.fallbackSrc = picture('Fallback', 0, 480);
      button('Break picture 1', async () => {
        const img = s.querySelector('img')!;
        img.src = 'data:image/png;base64,broken';
        await new Promise((done) => setTimeout(done, 200));
        log(
          img.src.includes('Fallback') ? 'fallback in place' : 'still broken',
        );
      });
      button('Remove all', () => {
        s.replaceChildren(el('p', 'Nothing here yet', { slot: 'empty' }));
      });
    },
    code: "const { picture } = await import('../../lib/lightbox-example.js');\ns.fallbackSrc = picture('Fallback', 0, 480);\nbutton('Break picture 1', async () => { const img = s.querySelector('img')!; img.src = 'data:image/png;base64,broken'; await new Promise((done) => setTimeout(done, 200)); log(img.src.includes('Fallback') ? 'fallback in place' : 'still broken'); });\nbutton('Remove all', () => { s.replaceChildren(el('p', 'Nothing here yet', { slot: 'empty' })); });",
  },
);
