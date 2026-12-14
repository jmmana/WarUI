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
  id: 'DATA-A02-F01',
  title: 'Declarative item template',
  expected:
    'Switching the template variant re-renders all items. Even-row highlighting follows context.even and shuffled items keep their DOM nodes through itemKey.',
  controls: [
    choice('variant', 'Template variant', 'two-line', ['plain', 'two-line']),
    check('even', 'Highlight even rows', true),
    check('index', 'Show index', false),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = people(12);
    list.itemClass = (_item, index) =>
      values.even && index % 2 === 0 ? 'even-row' : '';
    list.itemTemplate = (item, index, ctx) => {
      const p = item as ReturnType<typeof people>[number];
      const prefix = values.index ? `${index + 1}. ` : '';
      return values.variant === 'plain'
        ? html`${prefix}${p.name}`
        : html`<span
            >${prefix}${p.name}<br />${p.email}${ctx?.last ? ' (last)' : ''}</span
          >`;
    };
    button('Shuffle data', () => {
      list.items = [...(list.items as unknown[])].sort(
        () => Math.random() - 0.5,
      );
      log(`render counts: ${[...list.renderCount.values()].join(',')}`);
    });
  },
});
