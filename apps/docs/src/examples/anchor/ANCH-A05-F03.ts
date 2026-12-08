import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F03',
  'Focus management',
  'focus() goes to the active link and the focus ring is visible.',
  {
    setup: async ({ d, log, button }) => {
      button('Go to Usage and focus()', async () => {
        await d.goTo('usage');
        d.focus();
        log(d.shadowRoot?.activeElement?.textContent?.trim());
      });
    },
    code: "button('Go to Usage and focus()', async () => { await d.goTo('usage'); d.focus(); log(d.shadowRoot?.activeElement?.textContent?.trim()); });",
  },
);
