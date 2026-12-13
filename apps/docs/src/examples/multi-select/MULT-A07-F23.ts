import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F23',
  'Command availability predicates',
  'Commands expose enabled and visible predicates with a reason text.',
  [],
  {
    setup: (f) => {
      f.toolbar = true;
      f.value = ['Austria'];
      f.commands = [
        {
          id: 'merge',
          label: 'Merge',
          run: () => undefined,
          enabled: (s) => s.length > 1,
          reason: 'Pick at least two',
        },
      ];
    },
    actions: [
      ['Try merge', async (f) => ({ ran: await f.runCommand('merge') })],
    ],
  },
);
