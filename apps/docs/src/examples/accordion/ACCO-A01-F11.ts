import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F11',
  title: 'Dynamic add and remove items',
  expected:
    'Adding appends an item and removing drops the last one; the other items keep their state.',
  controls: [],
  markup: () => '',
  setup: (accordion, _values, log, button) => {
    let next = 3;
    const rows = [1, 2, 3].map((n) => ({
      value: `n${n}`,
      header: `Item ${n}`,
      content: `Body ${n}`,
    }));
    accordion.items = [...rows];
    const show = () => log(`${rows.length} items`);
    button('Add', () => {
      rows.push({
        value: `n${++next}`,
        header: `Item ${next}`,
        content: `Body ${next}`,
      });
      accordion.items = [...rows];
      show();
    });
    button('Remove last', () => {
      rows.pop();
      accordion.items = [...rows];
      show();
    });
  },
});
