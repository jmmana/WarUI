import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F09',
  'Polite screen-reader live announcement on open/close state changes',
  'A polite live region says when the dial opens and closes.',
  {
    setup: ({ d, log, button }) => {
      d.announceState = true;
      button('Toggle', () => {
        d.toggleDial();
        setTimeout(
          () =>
            log(
              `live region: ${d.shadowRoot?.querySelector('[aria-live]')?.textContent?.trim()}`,
            ),
          300,
        );
      });
    },
    code: "d.announceState = true;\nbutton('Toggle', () => { d.toggleDial(); setTimeout(() => log(`live region: ${d.shadowRoot?.querySelector('[aria-live]')?.textContent?.trim()}`), 300); });",
  },
);
