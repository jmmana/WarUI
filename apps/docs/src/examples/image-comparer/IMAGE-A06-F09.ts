import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F09',
  'Metadata and analytics hooks',
  'Events and local counts feed your analytics; nothing is sent.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-interaction', (event) =>
        log(JSON.stringify((event as CustomEvent).detail)),
      );
      const sun = s.beforeSrc;
      const moon = s.afterSrc;
      s.pairs = [
        { name: 'Version 1', before: sun, after: moon },
        { name: 'Version 2', before: moon, after: sun },
        { name: 'Version 3', before: sun, after: sun },
      ];
      button('Open pair 2', () => s.go(1));
      button('Counts', () => log(JSON.stringify(s.getStats())));
    },
    code: "s.addEventListener('war-interaction', (event) => log(JSON.stringify((event as CustomEvent).detail)));\nconst sun = s.beforeSrc;\nconst moon = s.afterSrc;\ns.pairs = [{ name: 'Version 1', before: sun, after: moon }, { name: 'Version 2', before: moon, after: sun }, { name: 'Version 3', before: sun, after: sun }];\nbutton('Open pair 2', () => s.go(1));\nbutton('Counts', () => log(JSON.stringify(s.getStats())));",
  },
);
