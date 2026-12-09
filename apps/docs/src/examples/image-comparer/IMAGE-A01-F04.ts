import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F04',
  'Overlay and opacity blend',
  'Blend one image over the other with adjustable opacity.',
  {
    attributes: [['mode', 'overlay']],
    setup: ({ s, button }) => {
      for (const value of [0, 0.5, 1])
        button(`${value * 100}%`, () => {
          s.opacity = value;
        });
    },
    code: 'for (const value of [0, 0.5, 1]) button(`${value * 100}%`, () => { s.opacity = value; });',
  },
);
