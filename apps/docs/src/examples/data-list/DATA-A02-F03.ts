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
  id: 'DATA-A02-F03',
  title: 'Divider styles and custom divider template',
  expected:
    'Each mode changes the separators immediately. Inset starts at the configured offset and the custom preset labels changes between neighbours.',
  controls: [
    choice('mode', 'Dividers', 'full', ['none', 'full', 'inset', 'custom']),
    { name: 'inset', label: 'Inset offset (px)', type: 'number', default: 48 },
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(8);
    list.dividers = values.mode as 'none' | 'full' | 'inset' | 'custom';
    list.dividerInset = Number(values.inset);
    list.dividerTemplate = ({ previous, next }) =>
      html`${(previous as { id: number }).id} to ${(next as { id: number }).id}`;
  },
});
