import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F06',
  'Multi-row grid matrix layout (rows & gridFill)',
  'Rows lays the slides out as a grid that scrolls sideways, filled by column or by row.',
  {
    setup: async ({ s, log, button, el }) => {
      s.replaceChildren(
        ...Array.from({ length: 12 }, (_, i) =>
          el('div', String(i + 1), {
            style:
              'border:1px solid;display:grid;place-items:center;min-block-size:3rem;border-radius:.5rem',
          }),
        ),
      );
      s.slidesPerView = 3;
      s.rows = 2;
      s.gap = 8;
      const tops = () =>
        new Set(
          s.slides.map((slide) =>
            Math.round(slide.getBoundingClientRect().top),
          ),
        ).size;
      for (const rows of [1, 2, 3])
        button(`${rows} rows`, async () => {
          s.rows = rows;
          await s.updateComplete;
          log(`${rows} rows: ${tops()} distinct row positions`);
        });
      button('Fill by row', async () => {
        s.gridFill = 'row';
        await s.updateComplete;
        log(
          `gridFill ${s.gridFill}, slide 2 sits at x ${Math.round(s.slides[1]!.getBoundingClientRect().left)}`,
        );
      });
      button('Fill by column', async () => {
        s.gridFill = 'column';
        await s.updateComplete;
        log(
          `gridFill ${s.gridFill}, slide 2 sits at x ${Math.round(s.slides[1]!.getBoundingClientRect().left)}`,
        );
      });
    },
    code: "s.replaceChildren(...Array.from({ length: 12 }, (_, i) => el('div', String(i + 1), { style: 'border:1px solid;display:grid;place-items:center;min-block-size:3rem;border-radius:.5rem' })));\ns.slidesPerView = 3;\ns.rows = 2;\ns.gap = 8;\nconst tops = () => new Set(s.slides.map((slide) => Math.round(slide.getBoundingClientRect().top))).size;\nfor (const rows of [1, 2, 3]) button(`${rows} rows`, async () => { s.rows = rows; await s.updateComplete; log(`${rows} rows: ${tops()} distinct row positions`); });\nbutton('Fill by row', async () => { s.gridFill = 'row'; await s.updateComplete; log(`gridFill ${s.gridFill}, slide 2 sits at x ${Math.round(s.slides[1]!.getBoundingClientRect().left)}`); });\nbutton('Fill by column', async () => { s.gridFill = 'column'; await s.updateComplete; log(`gridFill ${s.gridFill}, slide 2 sits at x ${Math.round(s.slides[1]!.getBoundingClientRect().left)}`); });",
  },
);
