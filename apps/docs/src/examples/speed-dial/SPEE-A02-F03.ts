import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A02-F03',
  'Tooltip / contextual label display on action hover and keyboard focus',
  'Without static labels, hovering or focusing an action shows its label.',
  {
    setup: async ({ d, button }) => {
      d.staticLabels = false;
      button('Open and focus the first action', async () => {
        d.openDial();
        await d.updateComplete;
        d.focusFirstAction();
      });
    },
    code: "d.staticLabels = false;\nbutton('Open and focus the first action', async () => { d.openDial(); await d.updateComplete; d.focusFirstAction(); });",
  },
);
