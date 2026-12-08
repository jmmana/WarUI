import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F09',
  'Analytics-free usage hooks',
  'Local counts and war-interaction events; nothing leaves the page.',
  {
    setup: ({ d, log, button }) => {
      d.addEventListener('war-interaction', (event) =>
        log((event as CustomEvent).detail),
      );
      button('getStats()', () => log(d.getStats()));
    },
    code: "d.addEventListener('war-interaction', (event) => log((event as CustomEvent).detail));\nbutton('getStats()', () => log(d.getStats()));",
  },
);
