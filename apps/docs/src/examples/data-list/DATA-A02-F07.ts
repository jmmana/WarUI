import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Contact ${i + 1}`,
    email: `contact${i + 1}@example.test`,
  }));
void html;

export default datalistExample({
  id: 'DATA-A02-F07',
  title: 'Structured item slots',
  expected:
    'Avatar, title, subtitle, meta and actions render in a consistent structure and actions raise itemAction.',
  controls: [check('actions', 'Show actions', true)],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(5);
    list.itemSlots = {
      avatar: (item) => String((item as { name: string }).name).slice(-1),
      title: 'name',
      subtitle: 'email',
      meta: () => 'today',
      actions: values.actions
        ? () => [{ id: 'open', label: 'Open' }]
        : () => [],
    };
    list.addEventListener('itemAction', (event) => {
      log(
        `action ${(event as CustomEvent<{ action: string; key: number }>).detail.action} on ${(event as CustomEvent<{ key: number }>).detail.key}`,
      );
    });
  },
});
