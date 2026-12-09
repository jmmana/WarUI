import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A03-F08',
  'Interactive track scrollbar scrubber (showScrollbar, draggableScrollbar)',
  'A range control under the track shows the position and, when draggable, moves it.',
  {
    attributes: [
      ['show-scrollbar', true],
      ['draggable-scrollbar', true],
    ],
    setup: ({ s, log, button }) => {
      s.showScrollbar = true;
      s.draggableScrollbar = true;
      button('Scrub to the end', () => {
        const bar = s.shadowRoot!.querySelector<HTMLInputElement>('.scrub')!;
        bar.value = '1000';
        bar.dispatchEvent(new Event('input'));
        log(`slide ${s.activeIndex + 1} of ${s.slideTotal}`);
      });
      button('Read only', () => {
        s.draggableScrollbar = false;
        log('draggableScrollbar false');
      });
    },
    code: "s.showScrollbar = true;\ns.draggableScrollbar = true;\nbutton('Scrub to the end', () => {\n  const bar = s.shadowRoot!.querySelector<HTMLInputElement>('.scrub')!;\n  bar.value = '1000';\n  bar.dispatchEvent(new Event('input'));\n  log(`slide ${s.activeIndex + 1} of ${s.slideTotal}`);\n});\nbutton('Read only', () => { s.draggableScrollbar = false; log('draggableScrollbar false'); });",
  },
);
