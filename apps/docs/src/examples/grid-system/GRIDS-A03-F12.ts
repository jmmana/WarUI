import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F12',
  'Container and cell queries',
  'Columns follow the container width instead of the window when container-query is on.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      log(`container-query ${s.containerQuery}: ${s.columnCount} columns`);
      button('Toggle container-query', () => {
        s.containerQuery = !s.containerQuery;
        void s.updateComplete.then(() =>
          log(`container-query ${s.containerQuery}: ${s.columnCount} columns`),
        );
      });
    },
    code: "await s.updateComplete;\nlog(`container-query ${s.containerQuery}: ${s.columnCount} columns`);\nbutton('Toggle container-query', () => {\n  s.containerQuery = !s.containerQuery;\n  void s.updateComplete.then(() => log(`container-query ${s.containerQuery}: ${s.columnCount} columns`));\n});",
  },
);
