import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F05',
  'Live event log panel',
  'Every war-* event is also wrapped as war-event when unified-events is on.',
  [['unified-events', true]],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      [
        'Log events',
        (f) => {
          const seen: string[] = [];
          f.addEventListener('war-event', (e) =>
            seen.push((e as CustomEvent<{ type: string }>).detail.type),
          );
          f.show();
          f.value = ['Apple'];
          f.hide();
          return { seen };
        },
      ],
    ],
  },
);
