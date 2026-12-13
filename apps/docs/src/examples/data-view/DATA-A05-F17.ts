import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F17',
  title: 'Master-detail expansion panels',
  expected:
    'Each item toggles its own detail panel. In single mode opening one closes the others, and panels stay attached to their item when sorting.',
  controls: [choice('mode', 'detailMode', 'multiple', ['single', 'multiple'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.keyField = 'id';
    element.detail = {
      mode: String(values.mode ?? 'multiple') as 'single' | 'multiple',
      isAvailable: (item) => item.status !== 'archived',
      template: ({ item, close }) =>
        html`<div>
          Notes for ${String(item.name)}.
          <button type="button" @click=${close}>Close</button>
        </div>`,
    };
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: id % 4 === 3 ? 'archived' : 'open',
    }));
  },
});
