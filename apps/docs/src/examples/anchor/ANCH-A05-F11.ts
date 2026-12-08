import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F11',
  'Touch and magnification',
  'touch-targets gives each link at least 44 pixels.',
  {
    setup: async ({ d, log, button }) => {
      button('Toggle touch targets', async () => {
        d.touchTargets = !d.touchTargets;
        await d.updateComplete;
        log(
          `link height: ${Math.round(d.shadowRoot!.querySelector('[part~="link"]')!.getBoundingClientRect().height)}px`,
        );
      });
    },
    code: "button('Toggle touch targets', async () => { d.touchTargets = !d.touchTargets; await d.updateComplete; log(`link height: ${Math.round(d.shadowRoot!.querySelector('[part~=\"link\"]')!.getBoundingClientRect().height)}px`); });",
  },
);
