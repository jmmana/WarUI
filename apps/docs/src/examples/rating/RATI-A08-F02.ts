import { addButtons, ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F02',
  'React wrapper with state binding and ref helper',
  'Property and war-change bindings fire cleanly; the forwarded ref clears the rating.',
  [],
  [
    ['value', '2'],
    ['max', '5'],
  ],
  {
    configure: () => [
      ['value', '2'],
      ['max', '5'],
    ],
    wire: (element) => {
      addButtons(element, [
        [
          'Clear via Ref',
          () => (element as HTMLElement & { clear(): void }).clear(),
        ],
      ]);
    },
  },
);
