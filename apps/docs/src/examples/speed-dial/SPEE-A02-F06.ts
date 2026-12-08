import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F06',
  'Action-specific color / intent accents (action.color)',
  'An action can carry an intent colour.',
  {
    setup: ({ d }) => {
      d.actions = [
        { id: 'a', label: 'Default', icon: '•' },
        { id: 'b', label: 'Primary', icon: '★', color: 'primary' },
        { id: 'c', label: 'Accent', icon: '◆', color: 'accent' },
        { id: 'd', label: 'Delete', icon: '×', color: 'danger' },
      ];
      d.openDial();
    },
    code: "d.actions = [{ id: 'a', label: 'Default', icon: '•' }, { id: 'b', label: 'Primary', icon: '★', color: 'primary' }, { id: 'c', label: 'Accent', icon: '◆', color: 'accent' }, { id: 'd', label: 'Delete', icon: '×', color: 'danger' }];\nd.openDial();",
  },
);
