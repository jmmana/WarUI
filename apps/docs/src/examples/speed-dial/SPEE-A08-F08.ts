import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F08',
  "Strict Content Security Policy (CSP) compliance (style-src 'self', script-src 'self')",
  "Styles are constructable stylesheets, so style-src 'self' needs no inline style tags.",
  {
    setup: ({ d, log, button }) => {
      d.openDial();
      button('Count style tags', () =>
        log(
          `style tags: ${d.shadowRoot!.querySelectorAll('style').length}, adopted sheets: ${d.shadowRoot!.adoptedStyleSheets.length}`,
        ),
      );
    },
    code: "d.openDial();\nbutton('Count style tags', () => log(`style tags: ${d.shadowRoot!.querySelectorAll('style').length}, adopted sheets: ${d.shadowRoot!.adoptedStyleSheets.length}`));",
  },
);
