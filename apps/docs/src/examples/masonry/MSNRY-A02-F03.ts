import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F03',
  'Item update and height change handling',
  'When the content of an existing item changes height (image load, accordion expand, text edit), the component detects the size change and reflows only the affected columns.',
  {
    attributes: [['observe-resize', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 'a', title: 'A', height: 80 },
        { id: 'b', title: 'B', height: 120 },
        { id: 'c', title: 'C', height: 90 },
      ];
      button('Make B taller', () => {
        s.updateItem('b', { height: 220 });
        log('updateItem(b, height 220)');
      });
      button('Make B shorter', () => {
        s.updateItem('b', { height: 60 });
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 'a', title: 'A', height: 80 }, { id: 'b', title: 'B', height: 120 }, { id: 'c', title: 'C', height: 90 }];\nbutton('Make B taller', () => { s.updateItem('b', { height: 220 }); log('updateItem(b, height 220)'); });\nbutton('Make B shorter', () => { s.updateItem('b', { height: 60 }); });",
  },
);
