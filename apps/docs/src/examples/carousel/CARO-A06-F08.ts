import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A06-F08',
  'Compact, comfortable, and spacious density modes (density)',
  'density sizes the controls.',
  {
    setup: ({ s, log, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, async () => {
          s.density = density;
          await s.updateComplete;
          log(
            `${density}: dot target ${Math.round(s.shadowRoot!.querySelector('.dot')!.getBoundingClientRect().width)}px`,
          );
        });
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious'] as const) button(density, async () => { s.density = density; await s.updateComplete; log(`${density}: dot target ${Math.round(s.shadowRoot!.querySelector('.dot')!.getBoundingClientRect().width)}px`); });",
  },
);
