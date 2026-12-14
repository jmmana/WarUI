import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F15',
  'Cancelable before-change guards',
  'requestChange applies a change only after an async guard approves it.',
  [['before-change-timeout', '1000']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      f.value = ['Fruit 1'];
    },
    actions: [
      [
        'Approve',
        async (f) => ({
          applied: await f.requestChange([], () => Promise.resolve(true)),
          value: f.value,
        }),
      ],
      [
        'Too slow',
        async (f) => ({
          applied: await f.requestChange(
            ['Fruit 2'],
            () => new Promise(() => {}),
          ),
        }),
      ],
    ],
  },
);
