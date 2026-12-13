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
  id: 'DATA-A02-F04',
  title: 'Empty state template',
  expected:
    'The empty template shows the reason it is empty: no data, no results for a query or a custom reason.',
  controls: [
    choice('reason', 'Reason', 'no-data', ['no-data', 'no-results', 'offline']),
  ],
  setup(list, values, log, button) {
    void log;
    void button;
    list.itemKey = 'id';
    list.items = [];
    list.emptyReason = String(values.reason);
    list.filter = values.reason === 'no-results' ? 'zebra' : undefined;
    list.emptyTemplate = ({ reason, query }) =>
      html`<strong>Nothing here</strong>
        (${reason}${query ? `, query "${String(query)}"` : ''})`;
    button('Add items', () => {
      list.items = people(3);
    });
  },
});
