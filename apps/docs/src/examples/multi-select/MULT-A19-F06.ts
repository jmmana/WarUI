import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F06',
  'Async before-change confirmation',
  'requestChange waits for a confirmation, with data-pending-change shown meanwhile.',
  [['before-change-timeout', '2000']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
    },
    actions: [
      [
        'Confirm',
        async (f) => ({
          applied: await f.requestChange(
            ['Apple'],
            () => new Promise((r) => setTimeout(() => r(true), 500)),
          ),
        }),
      ],
      [
        'Refuse',
        async (f) => ({
          applied: await f.requestChange(['Banana'], () =>
            Promise.resolve(false),
          ),
        }),
      ],
    ],
  },
);
