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
  id: 'DATA-A02-F18',
  title: 'Animated layout transitions',
  expected:
    'Switching layout animates up to the configured number of items; reduced motion skips it.',
  controls: [
    { name: 'duration', label: 'Duration (ms)', type: 'number', default: 250 },
    { name: 'max', label: 'Max animated items', type: 'number', default: 20 },
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(30);
    list.transitions = {
      duration: Number(values.duration),
      maxAnimatedItems: Number(values.max),
    };
    list.layoutToggle = { options: ['list', 'grid'] };
    list.addEventListener('transitionEnd', () => log('transition ended'));
  },
});
