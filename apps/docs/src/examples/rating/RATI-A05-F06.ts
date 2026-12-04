import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

const SIMULATED =
  '--war-rating-active-color:Highlight;--war-rating-inactive-color:GrayText;background:Canvas;padding:0.5rem';

export default ratingExample(
  'RATI-A05-F06',
  'Windows High Contrast adaptation',
  'Under forced-colors the rating uses system colors; the toggle previews them with the same CSS system keywords.',
  [
    check('forced', 'Simulate forced-colors', true),
    check('disabled', 'Disabled', false),
  ],
  [
    ['aria-label', 'High contrast demo'],
    ['default-value', '3'],
    ['allow-half', true],
  ],
  {
    configure: () => [
      ['aria-label', 'High contrast demo'],
      ['default-value', '3'],
      ['allow-half', true],
    ],
    props: (values) => ({
      disabled: Boolean(values['disabled']),
      ...(values['forced'] ? { style: SIMULATED } : {}),
    }),
  },
);
