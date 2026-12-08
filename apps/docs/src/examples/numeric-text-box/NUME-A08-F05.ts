import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A08-F05',
  'Exposed parts',
  'Parts such as input and spinner can be styled.',
  {
    fields: [
      [
        ['label', 'Parts'],
        ['show-spinners', true],
        ['start-adornment', '#'],
        ['value', '4'],
      ],
    ],
    css: '[data-numeric-demo="NUME-A08-F05"] war-numeric-text-box::part(input) { font-weight: 700; } [data-numeric-demo="NUME-A08-F05"] war-numeric-text-box::part(spinner) { background: var(--war-color-primary); color: var(--war-color-surface); }',
  },
);
