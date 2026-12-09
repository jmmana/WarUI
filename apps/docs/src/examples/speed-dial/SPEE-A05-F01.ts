import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F01',
  'Trigger aria-expanded & aria-controls state synchronization',
  'The trigger reports aria-expanded and aria-controls.',
  {
    setup: async ({ d, log, button }) => {
      button('Open and read attributes', async () => {
        d.openDial();
        await d.updateComplete;
        const base = d.shadowRoot!.querySelector('[part~="base"]')!;
        log(
          `aria-expanded=${base.getAttribute('aria-expanded')} aria-controls=${base.getAttribute('aria-controls')} aria-haspopup=${base.getAttribute('aria-haspopup')}`,
        );
      });
    },
    code: "button('Open and read attributes', async () => {\n  d.openDial();\n  await d.updateComplete;\n  const base = d.shadowRoot!.querySelector('[part~=\"base\"]')!;\n  log(`aria-expanded=${base.getAttribute('aria-expanded')} aria-controls=${base.getAttribute('aria-controls')} aria-haspopup=${base.getAttribute('aria-haspopup')}`);\n});",
  },
);
