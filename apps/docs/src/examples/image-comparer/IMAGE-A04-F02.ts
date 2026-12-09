import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A04-F02',
  'Zoom controls and presets',
  'Zoom buttons and presets.',
  {
    attributes: [['tools', 'zoom-out zoom-in reset']],
    setup: ({ s, button }) => {
      for (const zoom of [1, 2, 4])
        button(`${zoom}x`, () => s.setView({ zoom }));
    },
    code: 'for (const zoom of [1, 2, 4]) button(`${zoom}x`, () => s.setView({ zoom }));',
  },
);
