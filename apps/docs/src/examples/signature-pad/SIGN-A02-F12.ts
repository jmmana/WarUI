import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F12',
  'Responsive behaviour',
  'The drawing scales with its container and the toolbar wraps.',
  {
    attributes: [['tools', 'pen eraser undo redo clear']],
    setup: ({ s, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      for (const width of ['100%', '14rem'])
        button(width, () => {
          s.style.maxInlineSize = width;
        });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nfor (const width of ['100%', '14rem']) button(width, () => { s.style.maxInlineSize = width; });",
  },
);
