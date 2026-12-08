import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F11',
  'Touch and magnification',
  'touchTargets gives the button and entries at least 44 pixels.',
  {
    setup: async ({ d, log, button }) => {
      button('Toggle touch targets', async () => {
        d.touchTargets = !d.touchTargets;
        await d.updateComplete;
        log(`button height: ${Math.round(d.getBoundingClientRect().height)}px`);
      });
    },
    code: "button('Toggle touch targets', async () => {\n  d.touchTargets = !d.touchTargets;\n  await d.updateComplete;\n  log(`button height: ${Math.round(d.getBoundingClientRect().height)}px`);\n});",
  },
);
