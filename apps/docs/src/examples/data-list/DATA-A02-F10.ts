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
  id: 'DATA-A02-F10',
  title: 'Per-item conditional styling',
  expected: 'Class, style, attributes and state are derived from each item.',
  controls: [check('flag', 'Highlight odd ids', true)],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(8);
    list.itemClass = (_item, index) =>
      values.flag && index % 2 ? 'flagged' : '';
    list.itemStyle = (_item, index) =>
      index === 0 ? { 'font-weight': '700' } : ({} as Record<string, string>);
    list.itemAttributes = (item) => ({
      'data-contact': String((item as { id: number }).id),
    });
    list.itemState = (_item, index) => (index < 2 ? 'new' : undefined);
  },
});
