import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F06',
  'Click behaviour and custom handlers',
  'war-navigate is cancelable, so the application can handle the click.',
  {
    setup: ({ d, log, button }) => {
      let handled = false;
      d.addEventListener('war-navigate', (event) => {
        if (handled) {
          event.preventDefault();
          log('handled by the application, no scrolling');
        }
      });
      button('Handle clicks myself', () => {
        handled = !handled;
        log(`handled: ${handled}`);
      });
    },
    code: "let handled = false;\nd.addEventListener('war-navigate', (event) => { if (handled) { event.preventDefault(); log('handled by the application, no scrolling'); } });\nbutton('Handle clicks myself', () => { handled = !handled; log(`handled: ${handled}`); });",
  },
);
