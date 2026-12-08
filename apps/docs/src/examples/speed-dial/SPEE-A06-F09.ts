import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F09',
  'Custom trigger icon & active/open icon swap (icon, openIcon)',
  'icon and activeIcon swap when the dial opens.',
  {
    setup: ({ d, button }) => {
      d.icon = '✎';
      d.activeIcon = '×';
      button('Toggle', () => d.toggleDial());
    },
    code: "d.icon = '✎';\nd.activeIcon = '×';\nbutton('Toggle', () => d.toggleDial());",
  },
);
