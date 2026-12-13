import { warMasonryExample, summary } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A08-F03',
  'Vue component and composables',
  'In Vue, <WarMasonryList :items> renders one child per item with a scoped #item="{ item, index }" slot, and useMasonry() exposes layout(), appendItems() and the other methods. The buttons rebuild the children the way the list component does, with the item and its index.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      let items = [
        { id: 'a', title: 'Alpha' },
        { id: 'b', title: 'Beta' },
      ];
      const render = () => {
        s.replaceChildren(
          ...items.map((item, index) => {
            const slot = document.createElement('div');
            slot.dataset['key'] = item.id;
            slot.textContent = `${index}: ${item.title}`;
            return slot;
          }),
        );
        s.layout();
        log(items.map((i) => i.id).join(', '));
      };
      render();
      button('push to reactive array', () => {
        items = [...items, { id: `n${items.length}`, title: 'New' }];
        render();
      });
      button('reverse', () => {
        items = [...items].reverse();
        render();
      });
      button('useMasonry().layout()', () => {
        s.layout();
        log(summary(s));
      });
    },
    code: "await s.updateComplete;\nlet items = [{ id: 'a', title: 'Alpha' }, { id: 'b', title: 'Beta' }];\nconst render = () => { s.replaceChildren(...items.map((item, index) => { const slot = document.createElement('div'); slot.dataset.key = item.id; slot.textContent = index + ': ' + item.title; return slot; })); s.layout(); log(items.map((i) => i.id).join(', ')); };\nrender();\nbutton('push to reactive array', () => { items = [...items, { id: 'n' + items.length, title: 'New' }]; render(); });\nbutton('reverse', () => { items = [...items].reverse(); render(); });\nbutton('useMasonry().layout()', () => { s.layout(); log(summary(s)); });",
  },
);
