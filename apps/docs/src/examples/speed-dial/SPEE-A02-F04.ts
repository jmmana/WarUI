import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F04',
  'Action item icons & custom icon fallback rendering',
  'Each action has an icon; one without icon falls back to its initial.',
  {
    setup: ({ d }) => {
      d.actions = [
        { id: 'a', label: 'Mail', icon: '✉' },
        { id: 'b', label: 'Phone' },
      ];
      d.icon = '+';
      d.activeIcon = '×';
    },
    code: "d.actions = [{ id: 'a', label: 'Mail', icon: '✉' }, { id: 'b', label: 'Phone' }];\nd.icon = '+';\nd.activeIcon = '×';",
  },
);
