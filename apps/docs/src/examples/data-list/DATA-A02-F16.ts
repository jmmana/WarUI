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
  id: 'DATA-A02-F16',
  title: 'Runtime dataview layout toggle',
  expected:
    'The toggle changes the layout at runtime; precedence decides who wins against responsive rules.',
  controls: [
    choice('precedence', 'Precedence', 'user', [
      'user',
      'responsive',
      'property',
    ]),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(9);
    list.layoutToggle = { options: ['list', 'grid', 'masonry'] };
    list.layoutPrecedence = values.precedence as
      'user' | 'responsive' | 'property';
    list.addEventListener('layoutChange', (event) =>
      log(`layout ${(event as CustomEvent<{ layout: string }>).detail.layout}`),
    );
    button('setLayout(grid)', () => list.setLayout('grid'));
  },
});
