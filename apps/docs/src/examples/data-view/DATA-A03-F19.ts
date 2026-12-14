import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F19',
  title: 'Template rendering with virtualization',
  expected:
    'Only the visible window is in the DOM, items keep aria-posinset and aria-setsize, and measured sizes correct the scroll offsets.',
  controls: [check('virtual', 'Virtual', true)],
  attributes: (values) => [
    ['layout', 'list'],
    ['estimated-item-size', '40'],
    ...(values.virtual === false
      ? []
      : ([['virtual', '']] as [string, string][])),
  ],
  setup(element, values) {
    element.virtual = values.virtual !== false;
    element.templateSelector = (item) =>
      Number(item.id) % 5 === 0 ? 'tall' : 'short';
    element.templates = {
      short: (item) => html`<span>${String(item.title)}</span>`,
      tall: (item) =>
        html`<span>${String(item.title)}</span>
          <p>Details</p>`,
    };
    element.data = Array.from({ length: 5000 }, (_, id) => ({
      id,
      title: `Item ${id + 1}`,
    }));
  },
});
