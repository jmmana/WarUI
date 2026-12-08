import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F02',
  'Static / always-visible action labels (staticLabels="true" | "false")',
  'staticLabels keeps every label visible, otherwise they show on hover and focus.',
  {
    setup: ({ d, button }) => {
      d.dialDirection = 'up';
      button('Toggle staticLabels', () => {
        d.staticLabels = !d.staticLabels;
        void d.openDial();
      });
    },
    code: "d.dialDirection = 'up';\nbutton('Toggle staticLabels', () => { d.staticLabels = !d.staticLabels; void d.openDial(); });",
  },
);
