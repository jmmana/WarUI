import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A01-F08',
  'Adaptive auto-height adjustment for variable-height slides (autoHeight)',
  'autoHeight resizes the carousel to the height of the active slide.',
  {
    attributes: [['auto-height', true]],
    setup: async ({ s, log, button, el }) => {
      s.replaceChildren(
        ...[4, 9, 6, 12].map((rows, i) =>
          el('div', `Slide ${i + 1}\n${'line\n'.repeat(rows)}`, {
            style:
              'white-space:pre-line;border:1px solid;border-radius:.5rem;padding:.5rem',
          }),
        ),
      );
      s.autoHeight = true;
      const height = () =>
        Math.round(
          s.shadowRoot!.querySelector('.viewport')!.getBoundingClientRect()
            .height,
        );
      for (let i = 0; i < 4; i++)
        button(`Slide ${i + 1}`, async () => {
          s.goTo(i);
          await new Promise((done) => setTimeout(done, 700));
          log(`slide ${i + 1}: viewport is ${height()}px tall`);
        });
    },
    code: "s.replaceChildren(...[4, 9, 6, 12].map((rows, i) => el('div', `Slide ${i + 1}\\n${'line\\n'.repeat(rows)}`, { style: 'white-space:pre-line;border:1px solid;border-radius:.5rem;padding:.5rem' })));\ns.autoHeight = true;\nconst height = () => Math.round(s.shadowRoot!.querySelector('.viewport')!.getBoundingClientRect().height);\nfor (let i = 0; i < 4; i++) button(`Slide ${i + 1}`, async () => { s.goTo(i); await new Promise((done) => setTimeout(done, 700)); log(`slide ${i + 1}: viewport is ${height()}px tall`); });",
  },
);
