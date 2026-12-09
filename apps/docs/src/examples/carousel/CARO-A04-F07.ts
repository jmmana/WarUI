import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F07',
  'Declarative data-driven items array mode with custom renderer',
  'items draws slides from data and renderItem gives them any markup.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren();
      s.items = [
        { id: 'a', name: 'Notebook', price: 12 },
        { id: 'b', name: 'Lamp', price: 30 },
        { id: 'c', name: 'Chair', price: 85 },
      ];
      s.renderItem = (item) =>
        el('div', `${item.name}: ${item.price} USD`, {
          style: 'padding:1rem;border:1px solid',
        });
      button('Add a product', () => {
        s.items = [
          ...s.items,
          { id: String(s.items.length), name: 'Desk', price: 140 },
        ];
        log(`${s.items.length} slides`);
      });
      button('Next', () => {
        s.next();
        log(`slide ${s.activeIndex + 1}`);
      });
    },
    code: "s.replaceChildren();\ns.items = [{ id: 'a', name: 'Notebook', price: 12 }, { id: 'b', name: 'Lamp', price: 30 }, { id: 'c', name: 'Chair', price: 85 }];\ns.renderItem = (item) => el('div', `${item.name}: ${item.price} USD`, { style: 'padding:1rem;border:1px solid' });\nbutton('Add a product', () => { s.items = [...s.items, { id: String(s.items.length), name: 'Desk', price: 140 }]; log(`${s.items.length} slides`); });\nbutton('Next', () => { s.next(); log(`slide ${s.activeIndex + 1}`); });",
  },
);
