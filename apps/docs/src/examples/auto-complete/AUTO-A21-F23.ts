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
        (f) => ({
          state: f.getMachineState(),
          canOpen: f.canSend('open'),
          canClose: f.canSend('close'),
        }),
      ],
      ['send open', (f) => f.send('open')],
      ['send close', (f) => f.send('close')],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
  },
);
