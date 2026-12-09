import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F07',
  'Group-stepping pagination (slidesPerGroup) vs. single-step scrolling',
  'slidesPerGroup moves by a whole page of slides instead of one.',
  {
    setup: async ({ s, log, button, el }) => {
      s.replaceChildren(
        ...Array.from({ length: 9 }, (_, i) =>
          el('div', String(i + 1), {
            style:
              'border:1px solid;display:grid;place-items:center;min-block-size:4rem;border-radius:.5rem',
          }),
        ),
      );
      s.slidesPerView = 3;
      s.slidesPerGroup = 3;
      const report = () =>
        log(
          `group ${s.slidesPerGroup}: first slide ${s.activeIndex + 1}, page ${s.getState().page + 1} of ${s.getState().pages}`,
        );
      button('Next', () => {
        s.next();
        report();
      });
      button('Group of 1', async () => {
        s.slidesPerGroup = 1;
        await s.updateComplete;
        report();
      });
      button('Group of 3', async () => {
        s.slidesPerGroup = 3;
        await s.updateComplete;
        report();
      });
    },
    code: "s.replaceChildren(...Array.from({ length: 9 }, (_, i) => el('div', String(i + 1), { style: 'border:1px solid;display:grid;place-items:center;min-block-size:4rem;border-radius:.5rem' })));\ns.slidesPerView = 3;\ns.slidesPerGroup = 3;\nconst report = () => log(`group ${s.slidesPerGroup}: first slide ${s.activeIndex + 1}, page ${s.getState().page + 1} of ${s.getState().pages}`);\nbutton('Next', () => { s.next(); report(); });\nbutton('Group of 1', async () => { s.slidesPerGroup = 1; await s.updateComplete; report(); });\nbutton('Group of 3', async () => { s.slidesPerGroup = 3; await s.updateComplete; report(); });",
  },
);
