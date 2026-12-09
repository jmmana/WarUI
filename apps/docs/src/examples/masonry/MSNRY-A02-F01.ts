import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F01',
  'Declarative item list binding',
  'Items are supplied as an array of data objects or as child elements; the component creates and destroys the corresponding DOM nodes and re-packs automatically.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 1, title: 'First', height: 90 },
        { id: 2, title: 'Second', height: 130 },
        { id: 3, title: 'Third', height: 70 },
      ];
      let next = 4;
      button('Add item', () => {
        s.items = [
          ...s.items,
          { id: next, title: `Item ${next}`, height: 60 + ((next * 37) % 100) },
        ];
        next++;
      });
      button('Remove last', () => {
        s.items = s.items.slice(0, -1);
      });
      button('Replace array', () => {
        s.items = [{ id: 'x', title: 'Replaced', height: 100 }];
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, title: 'First', height: 90 }, { id: 2, title: 'Second', height: 130 }, { id: 3, title: 'Third', height: 70 }];\nlet next = 4;\nbutton('Add item', () => { s.items = [...s.items, { id: next, title: `Item ${next}`, height: 60 + (next * 37) % 100 }]; next++; });\nbutton('Remove last', () => { s.items = s.items.slice(0, -1); });\nbutton('Replace array', () => { s.items = [{ id: 'x', title: 'Replaced', height: 100 }]; });",
  },
);
