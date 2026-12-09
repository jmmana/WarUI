import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A06-F07',
  'Arrow button visual shapes & overlay scrim presets (arrowVariant)',
  'arrowVariant offers circle, square, plain and scrim arrows.',
  {
    setup: ({ s, log, button }) => {
      for (const variant of ['circle', 'square', 'plain', 'scrim'] as const)
        button(variant, () => {
          s.arrowVariant = variant;
          log(`arrowVariant ${variant}`);
        });
    },
    code: "for (const variant of ['circle', 'square', 'plain', 'scrim'] as const) button(variant, () => { s.arrowVariant = variant; log(`arrowVariant ${variant}`); });",
  },
);
