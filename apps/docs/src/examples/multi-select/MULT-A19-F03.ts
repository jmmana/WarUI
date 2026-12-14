import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F03',
  'Unified event payload envelope',
  'With unified-events every event also arrives as war-event with type, source, timestamp and payload.',
  [['unified-events', true]],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
      f.addEventListener('war-event', () => {});
    },
    actions: [
      [
        'Select Apple',
        (f) => {
          const seen: string[] = [];
          f.addEventListener(
            'war-event',
            (e) => seen.push((e as CustomEvent<{ type: string }>).detail.type),
            { once: false },
          );
          f.value = ['Apple'];
          return { types: seen };
        },
      ],
    ],
  },
);
