import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F25',
  'Cross-framework event binding parity',
  'Every event is a war-* CustomEvent whose detail is identical in React, Vue, Angular and plain DOM.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'Envelope',
        (f) => {
          f.unifiedEvents = true;
          const seen: unknown[] = [];
          f.addEventListener('war-event', (e) =>
            seen.push((e as CustomEvent).detail),
          );
          f.value = ['Apple'];
          return { first: seen[0] };
        },
      ],
    ],
  },
);
