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
  id: 'DATA-A02-F09',
  title: 'Fixed versus variable item heights',
  expected:
    'Fixed mode forces the size; variable mode follows content and reports itemResized.',
  controls: [
    choice('mode', 'Size mode', 'variable', ['fixed', 'variable']),
    { name: 'size', label: 'Fixed size (px)', type: 'number', default: 48 },
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(10);
    list.sizeMode = values.mode as 'fixed' | 'variable';
    list.itemSize = Number(values.size);
    list.itemTemplate = (item, index) =>
      html`${(item as { name: string }).name}${index % 3 === 0 ? html`<br />A second line` : ''}`;
    list.addEventListener('itemResized', (event) =>
      log(`resized ${(event as CustomEvent<{ key: number }>).detail.key}`),
    );
    button('Remeasure', () => list.remeasure());
  },
});
