import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F02',
  'Virtualized slide windowing for massive 1,000+ slide galleries (virtualize)',
  'virtualize draws only the slides around the active one out of thousands.',
  {
    attributes: [['pagination', 'fraction']],
    setup: ({ s, log, button }) => {
      s.replaceChildren();
      s.virtualize = true;
      s.pagination = 'fraction';
      s.items = Array.from({ length: 2000 }, (_, i) => ({
        id: String(i),
        caption: `Slide ${i + 1}`,
      }));
      const count = () => s.shadowRoot!.querySelectorAll('.slide').length;
      button('Count DOM slides', () =>
        log(`${count()} drawn of ${s.slideTotal}`),
      );
      button('Jump to 1500', async () => {
        s.goTo(1499);
        await new Promise((done) => setTimeout(done, 900));
        log(`slide ${s.activeIndex + 1}, ${count()} drawn`);
      });
    },
    code: "s.replaceChildren();\ns.virtualize = true;\ns.pagination = 'fraction';\ns.items = Array.from({ length: 2000 }, (_, i) => ({ id: String(i), caption: `Slide ${i + 1}` }));\nconst count = () => s.shadowRoot!.querySelectorAll('.slide').length;\nbutton('Count DOM slides', () => log(`${count()} drawn of ${s.slideTotal}`));\nbutton('Jump to 1500', async () => { s.goTo(1499); await new Promise((done) => setTimeout(done, 900)); log(`slide ${s.activeIndex + 1}, ${count()} drawn`); });",
  },
);
