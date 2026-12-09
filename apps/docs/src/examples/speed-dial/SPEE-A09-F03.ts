import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A09-F03',
  'Deterministic lifecycle cleanup & zero-leak disposal (disconnectedCallback)',
  'Removing the dial removes its document listeners and timers.',
  {
    setup: async ({ d, log, button }) => {
      button('Open, remove, then click elsewhere', async () => {
        d.openDial();
        await d.updateComplete;
        d.remove();
        document.body.click();
        log(`connected: ${d.isConnected}, events logged: ${d.eventLog.length}`);
      });
    },
    code: "button('Open, remove, then click elsewhere', async () => { d.openDial(); await d.updateComplete; d.remove(); document.body.click(); log(`connected: ${d.isConnected}, events logged: ${d.eventLog.length}`); });",
  },
);
