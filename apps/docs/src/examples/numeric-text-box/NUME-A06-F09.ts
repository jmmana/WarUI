import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A06-F09',
  'Focus, hover and caret styling',
  'Focus and hover states are styleable.',
  {
    fields: [
      [
        ['label', 'Hover or focus me'],
        ['value', '4'],
      ],
    ],
    css: '[data-numeric-demo="NUME-A06-F09"] war-numeric-text-box::part(input) { caret-color: var(--war-color-danger); } [data-numeric-demo="NUME-A06-F09"] war-numeric-text-box:hover::part(row), [data-numeric-demo="NUME-A06-F09"] war-numeric-text-box:focus-within::part(row) { outline: 2px dashed var(--war-color-primary); }',
  },
);
