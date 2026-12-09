import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A04-F09',
  'Deterministic handling of rapid back-to-back open/close toggles',
  'Many toggles in a row end in a predictable state.',
  {
    setup: async ({ d, log, button }) => {
      button('Toggle 101 times', async () => {
        for (let i = 0; i < 101; i += 1) d.toggleDial();
        await d.updateComplete;
        log(`open: ${d.open}`);
      });
    },
    code: "button('Toggle 101 times', async () => { for (let i = 0; i < 101; i += 1) d.toggleDial(); await d.updateComplete; log(`open: ${d.open}`); });",
  },
);
