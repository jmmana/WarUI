import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F03',
  'Locale-aware fraction counters & non-Latin numeral scripts (arab, deva, thai)',
  'The fraction, the page numbers and the labels use the numbering system of the locale.',
  {
    attributes: [['pagination', 'fraction']],
    setup: ({ s, log, button }) => {
      const report = () =>
        log(
          `${s.shadowRoot!.querySelector('.fraction')?.textContent?.trim()} · ${s.slides[0]!.getAttribute('aria-label')}`,
        );
      for (const system of ['latn', 'arab', 'deva', 'thai'])
        button(system, async () => {
          s.numberingSystem = system;
          await s.updateComplete;
          report();
        });
    },
    code: "const report = () => log(`${s.shadowRoot!.querySelector('.fraction')?.textContent?.trim()} · ${s.slides[0]!.getAttribute('aria-label')}`);\nfor (const system of ['latn', 'arab', 'deva', 'thai']) button(system, async () => { s.numberingSystem = system; await s.updateComplete; report(); });",
  },
);
