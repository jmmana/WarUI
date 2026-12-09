import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F09',
  'Virtual item insertion points',
  'Named insertion points that act as stable anchors; new items can be added relative to these anchors without knowing absolute indexes.',
  {
    setup: async (demo) => {
      const { s, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 1, title: 'One', height: 80 },
        { id: 2, title: 'Two', height: 100 },
        { id: 3, title: 'Three', height: 70 },
      ];
      button('Insert before 2', () => {
        s.insertItemsBefore(2, [{ id: 'b', title: 'Before 2', height: 60 }]);
      });
      button('Insert after 2', () => {
        s.insertItemsAfter(2, [{ id: 'a', title: 'After 2', height: 60 }]);
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, title: 'One', height: 80 }, { id: 2, title: 'Two', height: 100 }, { id: 3, title: 'Three', height: 70 }];\nbutton('Insert before 2', () => { s.insertItemsBefore(2, [{ id: 'b', title: 'Before 2', height: 60 }]); });\nbutton('Insert after 2', () => { s.insertItemsAfter(2, [{ id: 'a', title: 'After 2', height: 60 }]); });",
  },
);
