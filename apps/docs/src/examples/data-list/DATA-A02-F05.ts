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
  id: 'DATA-A02-F05',
  title: 'Loading skeleton template',
  expected:
    'Skeleton placeholders match the chosen shape and count and disappear when loading ends.',
  controls: [
    { name: 'count', label: 'Skeleton count', type: 'number', default: 4 },
    choice('shape', 'Shape', 'avatar-line', ['line', 'avatar-line', 'card']),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.loading = true;
    list.skeletonCount = Number(values.count);
    list.skeletonShape = values.shape as 'line' | 'avatar-line' | 'card';
    button('Finish loading', () => {
      list.items = people(5);
      list.loading = false;
      log('loaded');
    });
  },
});
