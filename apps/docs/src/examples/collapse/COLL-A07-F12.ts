import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F12',
  'Vertical and complex scripts',
  'Labels adapt to the writing mode and tall scripts are not clipped.',
  {
    name: 'writing-mode',
    label: 'Writing mode',
    type: 'select',
    default: 'vertical-rl',
    options: [
      { value: 'horizontal-tb', label: 'Horizontal' },
      { value: 'vertical-rl', label: 'Vertical, right to left' },
      { value: 'vertical-lr', label: 'Vertical, left to right' },
      { value: 'sideways-rl', label: 'Sideways' },
    ],
  },
  { label: '配送と返品 ภาษาไทย', locale: 'ja' },
);
