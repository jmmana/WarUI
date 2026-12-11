import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F13',
  'Custom command slots',
  'commands adds integrator-defined bulk actions that receive the selection.',
  [],
  {
    setup: (f) => {
      f.toolbar = true;
      f.value = ['Austria'];
      f.commands = [{ id: 'count', label: 'Count', run: () => undefined }];
    },
    actions: [['Run', async (f) => ({ ran: await f.runCommand('count') })]],
  },
);
