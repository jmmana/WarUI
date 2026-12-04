import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A04-F12',
  'war-change payload inspector',
  'Emits { value, previousValue } consistently across mouse and keyboard selection.',
  [],
  [
    ['allow-half', true],
    ['value', '2'],
  ],
  {
    configure: () => [
      ['allow-half', true],
      ['value', '2'],
    ],
    wire: (element, out) => {
      const lines: string[] = [];
      element.addEventListener('war-change', (event) => {
        lines.push(JSON.stringify((event as CustomEvent).detail));
        out(lines.slice(-3).join(' | '));
      });
      out('Click, or focus and use arrow keys');
    },
  },
);
