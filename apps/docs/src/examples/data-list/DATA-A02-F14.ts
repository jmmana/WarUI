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
  id: 'DATA-A02-F14',
  title: 'Per-item template selector',
  expected:
    'A selector chooses the template per item; layouts restrict where a template applies.',
  controls: [check('featured', 'Feature every third item', true)],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(9);
    list.templates = {
      featured: {
        render: (item) =>
          html`<strong>${(item as { name: string }).name}</strong> (featured)`,
        sizeHint: 72,
      },
      plain: {
        render: (item) => html`${(item as { name: string }).name}`,
        sizeHint: 40,
      },
    };
    list.templateSelector = (_item, index) =>
      values.featured && index % 3 === 0 ? 'featured' : 'plain';
  },
});
