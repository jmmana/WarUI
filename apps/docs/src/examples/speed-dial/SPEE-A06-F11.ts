import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F11',
  'Action button badge / status indicator support (badge)',
  'Actions can show a dot or a count badge.',
  {
    setup: ({ d }) => {
      d.actions = [
        { id: 'mail', label: 'Mail', icon: '✉', badge: 4 },
        { id: 'chat', label: 'Chat', icon: '☏', badge: 'dot' },
      ];
      d.openDial();
    },
    code: "d.actions = [{ id: 'mail', label: 'Mail', icon: '✉', badge: 4 }, { id: 'chat', label: 'Chat', icon: '☏', badge: 'dot' }];\nd.openDial();",
  },
);
