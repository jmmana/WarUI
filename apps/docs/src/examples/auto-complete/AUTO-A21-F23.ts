import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F23',
  'State machine core and visualizer',
  'getMachineState, canSend and send expose the field as a small state machine.',
  [],
  {
    actions: [
      [
        'State',
        async (f) => ({
          state: (await f.getMachineState()),
          canOpen: (await f.canSend('open')),
          canClose: (await f.canSend('close')),
        }),
      ],
      ['send open', async (f) => await f.send('open')],
      ['send close', async (f) => await f.send('close')],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
  },
);
