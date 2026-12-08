import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F12',
  'Single-action & minimal-action graceful rendering',
  'One action, or none, still renders cleanly.',
  {
    setup: ({ d, button }) => {
      button('One action', () => {
        d.actions = [{ id: 'a', label: 'Only', icon: '1' }];
        d.openDial();
      });
      button('No actions', () => {
        d.actions = [];
        d.openDial();
      });
    },
    code: "button('One action', () => { d.actions = [{ id: 'a', label: 'Only', icon: '1' }]; d.openDial(); });\nbutton('No actions', () => { d.actions = []; d.openDial(); });",
  },
);
