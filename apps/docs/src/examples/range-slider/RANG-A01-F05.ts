import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A01-F05',
  'Thumb crossing rules',
  'Thumbs stop at each other, swap roles or push, and stay ordered.',
  {
    attributes: [
      ['label', 'Crossing'],
      ['value', '40,60'],
    ],
    setup: ({ s, log, button }) => {
      for (const mode of ['stop', 'swap', 'push'] as const)
        button(mode, () => {
          s.crossing = mode;
          log(`crossing: ${mode}`);
        });
    },
    code: "for (const mode of ['stop', 'swap', 'push'] as const) button(mode, () => { s.crossing = mode; log(`crossing: ${mode}`); });",
  },
);
