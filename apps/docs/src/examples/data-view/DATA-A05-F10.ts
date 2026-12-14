import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F10',
  title: 'Custom group header and footer templates',
  expected:
    'Headers and footers render the custom templates. Clicking the action inside a header does not toggle the group, clicking elsewhere does.',
  controls: [check('footer', 'Show footer', true)],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = 'status';
    element.groupHeaderTemplate = (group) =>
      html`<strong>${group.label}</strong>
        <span>${group.count} tickets</span>
        <button type="button">Assign all</button>`;
    element.groupOptions = {
      groupHeaderClass: (group) => `level-${group.level ?? 0}`,
      groupFooterTemplate:
        values.footer === false
          ? undefined
          : (group) => html`<em>End of ${group.label}</em>`,
    };
    element.data = Array.from({ length: 24 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
    }));
  },
});
