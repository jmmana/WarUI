import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A09-F03',
  'Incremental updates and animation',
  'Applies data changes incrementally, reusing existing elements and animating only what changed, with a switch to turn animation off, so frequent updates stay cheap. Updates can be paused.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Change one thing', () => {
        const before = s.getDiagnostics().renders;
        s.move(0, 1);
        void s.updateComplete.then(() =>
          log(`renders: ${before} to ${s.getDiagnostics().renders}`),
        );
      });
    },
    code: "button('Change one thing', () => { const before = s.getDiagnostics().renders; s.move(0, 1); void s.updateComplete.then(() => log(`renders: ${before} to ${s.getDiagnostics().renders}`)); });",
  },
);
