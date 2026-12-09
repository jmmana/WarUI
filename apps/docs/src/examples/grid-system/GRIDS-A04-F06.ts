import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F06',
  'Add and remove cells with animation',
  'Animates cells as they enter, leave or move, instant under reduced motion. Duration is a token.',
  {
    attributes: [['animated', '']],
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 1, text: 'One', span: 4 },
        { id: 2, text: 'Two', span: 4 },
        { id: 3, text: 'Three', span: 4 },
      ];
      let n = 4;
      button('Add at the start', () => {
        s.items = [{ id: n, text: `Cell ${n}`, span: 4 }, ...s.items];
        n++;
      });
      button('Remove first', () => {
        s.items = s.items.slice(1);
      });
      button('Animation off', () => {
        s.animated = false;
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, text: 'One', span: 4 }, { id: 2, text: 'Two', span: 4 }, { id: 3, text: 'Three', span: 4 }];\nlet n = 4;\nbutton('Add at the start', () => { s.items = [{ id: n, text: `Cell ${n}`, span: 4 }, ...s.items]; n++; });\nbutton('Remove first', () => { s.items = s.items.slice(1); });\nbutton('Animation off', () => { s.animated = false; });",
  },
);
