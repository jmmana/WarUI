import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F01',
  'React component and hooks',
  'In React, <WarMasonry items={state}> renders the items from state and useMasonry() gives a stable object with layout(), appendItems() and the other element methods. The buttons set the items property the way a React render does, and call the same methods through the ref.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      let items: { id: number; title: string }[] = [
        { id: 1, title: 'One' },
        { id: 2, title: 'Two' },
      ];
      const sync = () => {
        s.items = [...items];
        log(`items prop -> ${items.length} rendered`);
      };
      sync();
      button('Add via state', () => {
        items = [
          ...items,
          { id: items.length + 1, title: `Card ${items.length + 1}` },
        ];
        sync();
      });
      button('Remove via state', () => {
        items = items.slice(0, -1);
        sync();
      });
      button('ref.layout()', () => {
        s.layout();
        log(summary(s));
      });
      button('ref.appendItems()', () => {
        s.appendItems([{ id: `r${Date.now()}`, title: 'Appended' }]);
        log('appended through the ref');
      });
    },
    code: "await s.updateComplete;\nlet items = [{ id: 1, title: 'One' }, { id: 2, title: 'Two' }];\nconst sync = () => { s.items = [...items]; log('items prop -> ' + items.length + ' rendered'); };\nsync();\nbutton('Add via state', () => { items = [...items, { id: items.length + 1, title: 'Card ' + (items.length + 1) }]; sync(); });\nbutton('Remove via state', () => { items = items.slice(0, -1); sync(); });\nbutton('ref.layout()', () => { s.layout(); log(summary(s)); });\nbutton('ref.appendItems()', () => { s.appendItems([{ id: 'r' + Date.now(), title: 'Appended' }]); log('appended through the ref'); });",
  },
);
