import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A03-F12',
  'Half steps, clear and label combined',
  'Select halves, click the active value to clear it, and read the label and war-change log.',
  [],
  [
    ['allow-half', true],
    ['allow-clear', 'true'],
    ['show-label', true],
  ],
  {
    configure: () => [
      ['allow-half', true],
      ['allow-clear', 'true'],
      ['show-label', true],
    ],
  },
);
