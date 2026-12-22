import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A06-F06',
  'Locale-aware fraction counters, page numbers & numeral scripts (arab, deva)',
  'The fraction, the page numbers and the labels use the numbering system of the locale.',
  {
    attributes: [['pagination', 'fraction']],
    setup: async ({ s, log, button }) => {
      const report = () =>
        log(
          `${s.shadowRoot!.querySelector('.fraction')?.textContent?.trim()} · ${s.slides[0]!.getAttribute('aria-label')}`,
        );
      // The fraction counter loads on demand; wait while the element is connected.
      await s.updateComplete;
      for (const system of ['latn', 'arab', 'deva', 'thai'])
        button(system, async () => {
          s.numberingSystem = system;
          await s.updateComplete;
          report();
        });
    },
    code: "const report = () => log(`${s.shadowRoot!.querySelector('.fraction')?.textContent?.trim()} · ${s.slides[0]!.getAttribute('aria-label')}`);\nawait s.updateComplete;\nfor (const system of ['latn', 'arab', 'deva', 'thai']) button(system, async () => { s.numberingSystem = system; await s.updateComplete; report(); });",
  },
);
