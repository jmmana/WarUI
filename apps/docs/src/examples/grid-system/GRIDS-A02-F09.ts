import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F09',
  'Orientation and aspect handling',
  'Adapts layouts for portrait and landscape and for aspect ratios. Rules are data.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.orientationColumns = { portrait: 2, landscape: 6 };
      log(
        `window ${innerWidth} x ${innerHeight}: ${innerHeight > innerWidth ? 'portrait' : 'landscape'}, ${s.columnCount} columns`,
      );
      button('Read again', () =>
        log(
          `${innerHeight > innerWidth ? 'portrait' : 'landscape'}: ${s.columnCount} columns`,
        ),
      );
      button('Clear', () => {
        s.orientationColumns = null;
      });
    },
    code: "await s.updateComplete;\ns.orientationColumns = { portrait: 2, landscape: 6 };\nlog(`window ${innerWidth} x ${innerHeight}: ${innerHeight > innerWidth ? 'portrait' : 'landscape'}, ${s.columnCount} columns`);\nbutton('Read again', () => log(`${innerHeight > innerWidth ? 'portrait' : 'landscape'}: ${s.columnCount} columns`));\nbutton('Clear', () => { s.orientationColumns = null; });",
  },
);
