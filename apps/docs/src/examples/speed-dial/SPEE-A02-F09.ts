import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F09',
  'Truncation & overflow safety on long static action labels',
  'Long static labels are clipped with an ellipsis at a configurable width.',
  {
    setup: ({ d }) => {
      d.actions = [
        {
          id: 'a',
          label: 'Export the complete quarterly report with every attachment',
          icon: '↓',
        },
      ];
      d.style.setProperty('--war-speed-dial-label-max-width', '10rem');
      d.openDial();
    },
    code: "d.actions = [{ id: 'a', label: 'Export the complete quarterly report with every attachment', icon: '↓' }];\nd.style.setProperty('--war-speed-dial-label-max-width', '10rem');\nd.openDial();",
  },
);
