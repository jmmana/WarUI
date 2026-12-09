import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

const labels = ['', 'ضعيف', 'مقبول', 'جيد', 'とても良い', 'Отлично'];

export default ratingExample(
  'RATI-A07-F05',
  'Multi-script font stack',
  'Arabic, Japanese and Cyrillic labels render with system fonts and no missing-glyph boxes; --war-rati-font-family overrides the stack.',
  [check('custom', 'Override --war-rati-font-family')],
  [
    ['show-label', true],
    ['default-value', '4'],
  ],
  {
    configure: () => [
      ['show-label', true],
      ['default-value', '4'],
    ],
    props: () => ({ tooltips: labels.slice(1) }),
    wire: (element, out, values) => {
      if (values.custom)
        element.style.setProperty('--war-rati-font-family', 'serif');
      out(
        values.custom ? 'Custom font override' : 'Default multi-script stack',
      );
    },
  },
);
