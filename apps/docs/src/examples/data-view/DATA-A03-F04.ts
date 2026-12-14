import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F04',
  title: 'Header and footer slots',
  expected:
    'The footer count follows the data. With sticky on, header and footer stay pinned while items scroll beneath them.',
  controls: [
    check('stickyHeader', 'Sticky header', true),
    check('stickyFooter', 'Sticky footer', true),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ...(values.stickyHeader !== false
      ? ([['sticky-header', '']] as [string, string][])
      : []),
    ...(values.stickyFooter !== false
      ? ([['sticky-footer', '']] as [string, string][])
      : []),
  ],
  setup(element) {
    element.data = Array.from({ length: 24 }, (_, id) => ({
      id,
      title: `Person ${id + 1}`,
    }));
    element.total = 310;
    element.slots = {
      header: () => html`<strong>Team directory</strong>`,
      footer: (ctx) =>
        html`<span>Showing ${ctx.visibleCount} of ${ctx.total}</span>`,
    };
  },
});
