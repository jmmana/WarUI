import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A06-F01',
  'Image set with navigation',
  'Move through a set of pairs.',
  {
    attributes: [['tools', 'previous next']],
    setup: async ({ s, log, button }) => {
      const sun = s.beforeSrc;
      const moon = s.afterSrc;
      s.pairs = [
        { name: 'Version 1', before: sun, after: moon },
        { name: 'Version 2', before: moon, after: sun },
        { name: 'Version 3', before: sun, after: sun },
      ];
      button('Pair', async () => {
        await s.updateComplete;
        log(`pair ${s.index + 1} of ${s.pairs.length}`);
      });
    },
    code: "const sun = s.beforeSrc;\nconst moon = s.afterSrc;\ns.pairs = [{ name: 'Version 1', before: sun, after: moon }, { name: 'Version 2', before: moon, after: sun }, { name: 'Version 3', before: sun, after: sun }];\nbutton('Pair', async () => { await s.updateComplete; log(`pair ${s.index + 1} of ${s.pairs.length}`); });",
  },
);
