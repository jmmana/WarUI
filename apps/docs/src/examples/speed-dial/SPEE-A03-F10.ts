import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F10',
  'Responsive direction switching across breakpoints (responsiveDirection)',
  'responsiveDirection changes the direction at breakpoints.',
  {
    setup: ({ d, log }) => {
      d.responsiveDirection = [
        { maxWidth: 599, direction: 'up' },
        { minWidth: 600, direction: 'right' },
      ];
      d.openDial();
      log(`viewport ${window.innerWidth}px -> ${d.dialDirection}`);
    },
    code: "d.responsiveDirection = [{ maxWidth: 599, direction: 'up' }, { minWidth: 600, direction: 'right' }];\nd.openDial();\nlog(`viewport ${window.innerWidth}px -> ${d.dialDirection}`);",
  },
);
