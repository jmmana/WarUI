import { addButtons, ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F04',
  'Vue reactive props and war-change log',
  'Reactive value and max stay in sync and the war-change payload is typed.',
  [],
  [
    ['value', '3'],
    ['max', '5'],
  ],
  {
    configure: () => [
      ['value', '3'],
      ['max', '5'],
    ],
    wire: (element) => {
      addButtons(element, [
        [
          'Reset Rating',
          () => (element as HTMLElement & { clear(): void }).clear(),
        ],
      ]);
    },
  },
);
