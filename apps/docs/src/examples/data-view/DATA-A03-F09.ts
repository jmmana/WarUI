import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F09',
  title: 'Group header templates',
  expected:
    'Headers render with the count. Pressing a header toggles its group and emits groupToggle. Sticky headers stay pinned while their group scrolls.',
  controls: [
    choice('group', 'Group by', 'status', ['none', 'status', 'assignee']),
    check('sticky', 'Sticky group headers', false),
    check('aggregate', 'Show aggregate in header', true),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ...(values.group && values.group !== 'none'
      ? ([['group-by', String(values.group)]] as [string, string][])
      : []),
    ...(values.sticky
      ? ([['sticky-group-headers', '']] as [string, string][])
      : []),
  ],
  setup(element, values) {
    element.groupHeaderTemplate = (group) =>
      html`${group.label}
      (${group.count})${
        values.aggregate
          ? html` total
            ${group.items.reduce((sum, item) => sum + Number(item.estimate ?? 0), 0)}`
          : ''
      }`;
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      title: `Task ${id + 1}`,
      status: ['todo', 'doing', 'done'][id % 3],
      assignee: ['Ana', 'Luis'][id % 2],
      estimate: id + 1,
    }));
  },
});
