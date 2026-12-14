import { html } from 'lit';
import { check } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F04',
  title: 'Immutable reference tracking',
  expected:
    'Replacing one todo object renders only that row. In-place mutation is intentionally invisible until that item is replaced with a new reference.',
  controls: [check('counters', 'Show render counters', true)],
  setup(list, values, log, button) {
    type Todo = { id: number; done: boolean };
    list.trackingMode = 'immutable';
    list.itemKey = 'id';
    list.itemTemplate = (item) => {
      const row = item as Todo;
      return html`Todo ${row.id + 1}: ${row.done ? 'Done' : 'Open'}
      ${values.counters ? `(renders: ${list.renderCount.get(row.id) ?? 0})` : ''}`;
    };
    list.items = Array.from({ length: 50 }, (_, id) => ({ id, done: false }));
    button('Toggle a random todo (new object)', () => {
      const index = Math.floor(Math.random() * list.items.length);
      list.items = list.items.map((item, i) =>
        i === index ? { ...(item as Todo), done: !(item as Todo).done } : item,
      );
      log(`Replaced todo ${index + 1}; other item references are unchanged.`);
    });
    button('Mutate first todo in place (wrong pattern)', () => {
      const first = list.items[0] as Todo;
      first.done = !first.done;
      list.items = list.items;
      log(
        'Immutable mode requires a new item and array reference. This mutation should not redraw the row.',
      );
    });
  },
});
