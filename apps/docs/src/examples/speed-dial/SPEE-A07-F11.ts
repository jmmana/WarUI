import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F11',
  'Locale-independent action geometry & fan-out spacing',
  'Spacing does not depend on the locale.',
  {
    setup: async ({ d, log, button }) => {
      d.closeOnOutsideClick = false;
      d.openDial();
      button('Compare positions in en and ja', async () => {
        const read = () =>
          [...d.shadowRoot!.querySelectorAll('[data-action]')]
            .map((node) => Math.round(node.getBoundingClientRect().top))
            .join(',');
        d.lang = 'en';
        await d.updateComplete;
        log(`en ${read()}`);
        d.lang = 'ja';
        await d.updateComplete;
        log(`ja ${read()}`);
      });
    },
    code: "d.closeOnOutsideClick = false;\nd.openDial();\nbutton('Compare positions in en and ja', async () => {\n  const read = () => [...d.shadowRoot!.querySelectorAll('[data-action]')].map((node) => Math.round(node.getBoundingClientRect().top)).join(',');\n  d.lang = 'en'; await d.updateComplete; log(`en ${read()}`);\n  d.lang = 'ja'; await d.updateComplete; log(`ja ${read()}`);\n});",
  },
);
