import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A02-F15',
  'Optimistic UI updates',
  'Supports provisional insertion of items that may later be confirmed or rolled back by the server, keeping the layout stable during the round-trip.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [{ id: 1, title: 'Saved', height: 80 }];
      let next = 2;
      let last = 0;
      button('Add optimistically', () => {
        last = next++;
        s.optimisticAdd({ id: last, title: `Pending ${last}`, height: 90 });
        log(`item ${last} shown as pending`);
      });
      button('Confirm', () => {
        s.confirmItem(last);
        log(`item ${last} confirmed`);
      });
      button('Roll back', () => {
        s.rollbackItem(last);
        log(`item ${last} removed`);
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, title: 'Saved', height: 80 }];\nlet next = 2;\nlet last = 0;\nbutton('Add optimistically', () => { last = next++; s.optimisticAdd({ id: last, title: `Pending ${last}`, height: 90 }); log(`item ${last} shown as pending`); });\nbutton('Confirm', () => { s.confirmItem(last); log(`item ${last} confirmed`); });\nbutton('Roll back', () => { s.rollbackItem(last); log(`item ${last} removed`); });",
  },
);
