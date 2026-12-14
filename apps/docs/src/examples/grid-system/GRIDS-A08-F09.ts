import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A08-F09',
  'Data adapters',
  'A small adapter turns a legacy row shape into grid cells.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      const rows = [
        { code: 'A', title: 'Revenue', width: 6 },
        { code: 'B', title: 'Costs', width: 3 },
        { code: 'C', title: 'Margin', width: 3 },
      ];
      const adapt = (list: typeof rows) =>
        list.map((row) => ({ id: row.code, text: row.title, span: row.width }));
      s.items = adapt(rows);
      button('Load another response', () => {
        s.items = adapt([
          { code: 'D', title: 'Orders', width: 4 },
          { code: 'E', title: 'Returns', width: 8 },
        ]);
        log('adapter reused with a new response');
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\nconst rows = [{ code: 'A', title: 'Revenue', width: 6 }, { code: 'B', title: 'Costs', width: 3 }, { code: 'C', title: 'Margin', width: 3 }];\nconst adapt = (list: typeof rows) => list.map((row) => ({ id: row.code, text: row.title, span: row.width }));\ns.items = adapt(rows);\nbutton('Load another response', () => {\n  s.items = adapt([{ code: 'D', title: 'Orders', width: 4 }, { code: 'E', title: 'Returns', width: 8 }]);\n  log('adapter reused with a new response');\n});",
  },
);
