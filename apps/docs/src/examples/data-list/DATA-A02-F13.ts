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
  id: 'DATA-A02-F13',
  title: 'Masonry layout',
  expected: 'Items are placed in the shortest column so columns stay balanced.',
  controls: [
    { name: 'columns', label: 'Columns', type: 'number', default: 3 },
    choice('placement', 'Placement', 'shortest', ['shortest', 'sequential']),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(14);
    list.layout = 'masonry';
    list.masonryOptions = {
      columns: Number(values.columns),
      gap: 8,
      placement: values.placement as 'shortest' | 'sequential',
    };
    list.itemTemplate = (item, index) =>
      html`${(item as { name: string }).name}${index % 2 ? html`<br />Taller tile<br />with more text` : ''}`;
    list.addEventListener('layoutComplete', () => log('layout complete'));
  },
});
