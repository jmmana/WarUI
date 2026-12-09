import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F05',
  'Events and lifecycle',
  'Events report each step, and before events can cancel.',
  {
    setup: ({ s, log, button }) => {
      for (const type of ['war-before-open', 'war-before-close'])
        s.addEventListener(type, () => log(type));
      let keep = false;
      s.addEventListener('war-before-close', (event) => {
        if (keep) event.preventDefault();
      });
      button('Toggle block close', () => {
        keep = !keep;
        log(`block close: ${keep}`);
      });
    },
    code: "for (const type of ['war-before-open', 'war-before-close']) s.addEventListener(type, () => log(type));\nlet keep = false;\ns.addEventListener('war-before-close', (event) => { if (keep) event.preventDefault(); });\nbutton('Toggle block close', () => { keep = !keep; log(`block close: ${keep}`); });",
  },
);
