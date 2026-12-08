import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F05',
  'Reverse action ordering (reverseActions="true" | "false")',
  'reverseActions flips the order without touching the array.',
  {
    setup: ({ d, button }) => {
      button('Toggle reverseActions', () => {
        d.reverseActions = !d.reverseActions;
        d.openDial();
      });
    },
    code: "button('Toggle reverseActions', () => { d.reverseActions = !d.reverseActions; d.openDial(); });",
  },
);
