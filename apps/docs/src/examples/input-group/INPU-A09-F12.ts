import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F12',
  'Vertical and complex scripts',
  'Vertical labels and tall scripts are not clipped.',
  {
    attributes: [
      ['label', '\u7e26\u66f8\u304d\u30e9\u30d9\u30eb'],
      [
        'helper-text',
        '\u0e20\u0e32\u0e29\u0e32\u0e44\u0e17\u0e22 \u0e17\u0e35\u0e48\u0e1c\u0e39\u0e49\u0e43\u0e0a\u0e49\u0e2d\u0e48\u0e32\u0e19\u0e44\u0e14\u0e49',
      ],
    ],
    setup: ({ g, button }) => {
      for (const mode of ['horizontal-tb', 'vertical-rl'] as const)
        button(mode, () => (g.writingMode = mode));
      button('Line height 2', () => g.style.setProperty('line-height', '2'));
    },
    code: "for (const mode of ['horizontal-tb', 'vertical-rl'] as const) button(mode, () => (g.writingMode = mode));\nbutton('Line height 2', () => g.style.setProperty('line-height', '2'));",
  },
);
