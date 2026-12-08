import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F10',
  'Analytics-free completion data',
  'Step views, skips and completions are counted locally and reported as events.',
  {
    setup: ({ s, log, button, show }) => {
      s.addEventListener('war-interaction', (event) =>
        log((event as CustomEvent).detail),
      );
      show();
      button('Next', () => s.next());
      button('Skip', () => s.skip());
      button('getStats()', () => log(s.getStats()));
    },
    code: "s.addEventListener('war-interaction', (event) => log((event as CustomEvent).detail));\nshow();\nbutton('Next', () => s.next());\nbutton('Skip', () => s.skip());\nbutton('getStats()', () => log(s.getStats()));",
  },
);
