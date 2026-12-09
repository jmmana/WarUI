import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A08-F08',
  'Colour scales and categorical palettes',
  'swatches() returns colour-blind safe palettes.',
  {
    setup: ({ s, log, button }) => {
      button('Palette highlight', () => {
        s.palette = 'okabe-ito';
        s.heatColor = s.swatches(5)[1]!;
        s.result = {
          score: 90,
          changed: 1,
          total: 10,
          passed: false,
          meanDelta: 0,
          maxDelta: 0,
          regions: [{ x: 20, y: 20, width: 60, height: 40 }],
        };
        log(s.swatches(5).join(' '));
      });
    },
    code: "button('Palette highlight', () => { s.palette = 'okabe-ito'; s.heatColor = s.swatches(5)[1]!; s.result = { score: 90, changed: 1, total: 10, passed: false, meanDelta: 0, maxDelta: 0, regions: [{ x: 20, y: 20, width: 60, height: 40 }] }; log(s.swatches(5).join(' ')); });",
  },
);
