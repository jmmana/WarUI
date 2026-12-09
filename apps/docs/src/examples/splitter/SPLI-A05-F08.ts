import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F08',
  'Analytics-free usage hooks',
  'getStats() counts interactions locally; nothing leaves the page.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-interaction', (event) =>
        log(
          `hook: ${(event as CustomEvent<{ action: string }>).detail.action}`,
        ),
      );
      button('Resize', () => {
        s.nudge(0, 20);
      });
      button('Collapse', () => {
        s.toggle(0);
      });
      button('getStats()', () => log(s.getStats()));
    },
    code: "s.addEventListener('war-interaction', (event) => log(`hook: ${(event as CustomEvent<{ action: string }>).detail.action}`));\nbutton('Resize', () => { s.nudge(0, 20); });\nbutton('Collapse', () => { s.toggle(0); });\nbutton('getStats()', () => log(s.getStats()));",
  },
);
