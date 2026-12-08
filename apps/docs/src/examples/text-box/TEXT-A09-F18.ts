import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F18',
  'Reflow and text spacing',
  'At 320px with wider text spacing nothing is clipped.',
  {
    attributes: [
      [
        'style',
        'width: 320px; letter-spacing: 0.12em; word-spacing: 0.16em; line-height: 1.5',
      ],
      ['helper-text', 'Spacing follows WCAG 1.4.12 values.'],
      ['clearable', true],
      ['default-value', 'Readable text'],
    ],
  },
);
