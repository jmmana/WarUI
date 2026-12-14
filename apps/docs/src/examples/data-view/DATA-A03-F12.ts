import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F12',
  title: 'Item class and style callbacks',
  expected:
    'Classes and styles apply to each item wrapper and update with the data or selection. State classes are always kept.',
  controls: [
    check('classes', 'Enable class callback', true),
    check('styles', 'Enable style callback', true),
    check('zebra', 'Zebra striping using index', false),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    if (values.classes !== false)
      element.itemClass = (item, { index }) => [
        `status-${String(item.status)}`,
        values.zebra && index % 2 ? 'odd' : '',
      ];
    if (values.styles !== false)
      element.itemStyle = (item) => ({
        opacity: item.status === 'paid' ? 0.6 : 1,
      });
    element.itemTemplate = (item) =>
      html`${String(item.title)} <strong>${String(item.status)}</strong>`;
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      title: `Invoice ${id + 1}`,
      status: id % 3 === 0 ? 'overdue' : id % 3 === 1 ? 'paid' : 'open',
    }));
  },
});
