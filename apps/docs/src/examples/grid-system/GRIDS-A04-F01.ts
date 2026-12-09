import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F01',
  'Data-driven cells',
  'Renders cells from an array with spans per item. Updates are efficient.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 1, text: 'Alpha', span: 6 },
        { id: 2, text: 'Beta', span: 6 },
        { id: 3, text: 'Gamma', span: 4 },
      ];
      let n = 4;
      button('Add cell', () => {
        s.appendItems([{ id: n, text: `Cell ${n}`, span: 4 }]);
        n++;
      });
      button('Remove last', () => {
        s.items = s.items.slice(0, -1);
      });
      button('Replace', () => {
        s.items = [{ id: 'x', text: 'Replaced', span: 12 }];
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, text: 'Alpha', span: 6 }, { id: 2, text: 'Beta', span: 6 }, { id: 3, text: 'Gamma', span: 4 }];\nlet n = 4;\nbutton('Add cell', () => { s.appendItems([{ id: n, text: `Cell ${n}`, span: 4 }]); n++; });\nbutton('Remove last', () => { s.items = s.items.slice(0, -1); });\nbutton('Replace', () => { s.items = [{ id: 'x', text: 'Replaced', span: 12 }]; });",
  },
);
