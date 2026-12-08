import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A04-F07',
  'Synchronous aria-expanded & visual open-state parity',
  'open and aria-expanded change together.',
  {
    setup: async ({ d, log, button }) => {
      const report = async () => {
        await d.updateComplete;
        log(
          `open=${d.open} aria-expanded=${d.shadowRoot?.querySelector('[part~="base"]')?.getAttribute('aria-expanded')}`,
        );
      };
      button('Open', () => {
        d.openDial();
        void report();
      });
      button('Close', () => {
        d.closeDial();
        void report();
      });
    },
    code: "const report = async () => { await d.updateComplete; log(`open=${d.open} aria-expanded=${d.shadowRoot?.querySelector('[part~=\"base\"]')?.getAttribute('aria-expanded')}`); };\nbutton('Open', () => { d.openDial(); void report(); });\nbutton('Close', () => { d.closeDial(); void report(); });",
  },
);
