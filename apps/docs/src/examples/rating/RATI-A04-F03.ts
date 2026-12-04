import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A04-F03',
  'Read-only half-star display',
  'Keeps 4.5 unchanged and emits zero user-triggered war-change events.',
  [],
  [
    ['value', '4.5'],
    ['allow-half', true],
    ['readonly', true],
    ['show-label', true],
  ],
  {
    configure: () => [
      ['value', '4.5'],
      ['allow-half', true],
      ['readonly', true],
      ['show-label', true],
    ],
    wire: (element, out) => {
      let count = 0;
      const report = () => out(`war-change count: ${count}`);
      element.addEventListener('war-change', () => {
        count += 1;
        report();
      });
      report();
    },
  },
);
