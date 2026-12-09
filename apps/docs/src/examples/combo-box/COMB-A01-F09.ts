import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F09',
  'Blur commit policy',
  'Type something unknown and leave the field: blur-behavior keep leaves the text; the buttons switch to revert, clear or commit.',
  [
    ['blur-behavior', 'keep'],
    ['allow-custom', true],
  ],
  {
    actions: ['keep', 'revert', 'clear', 'commit'].map(
      (mode) =>
        [
          mode,
          (box) => {
            box.blurBehavior = mode as 'keep';
            return { blurBehavior: mode };
          },
        ] as const,
    ),
  },
);
