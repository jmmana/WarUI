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
  id: 'DATA-A02-F08',
  title: 'Density presets',
  expected:
    'Density changes padding, gap and minimum height; the density token overrides win.',
  controls: [
    choice('density', 'Density', 'comfortable', [
      'compact',
      'comfortable',
      'spacious',
    ]),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(8);
    list.density = values.density as 'compact' | 'comfortable' | 'spacious';
    list.addEventListener('densityChange', (event) =>
      log(
        `density ${(event as CustomEvent<{ density: string }>).detail.density}`,
      ),
    );
  },
});
