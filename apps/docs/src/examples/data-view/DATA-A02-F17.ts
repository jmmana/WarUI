import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F17',
  title: 'Per-layout item templates',
  expected:
    'Each mode renders its own template when defined, otherwise the fallback; the context shows layout, index and selection.',
  controls: [choice('layout', 'Layout', 'grid', ['list', 'grid', 'compact'])],
  attributes: (values) => [['layout', String(values.layout ?? 'grid')]],
  setup(element, values) {
    element.keyField = 'id';
    element.layout = (values.layout ?? 'grid') as 'list' | 'grid' | 'compact';
    element.itemTemplate = (item) => html`<span>${String(item.name)}</span>`;
    element.templates = {
      grid: (item, _index, context) =>
        html`<strong>${String(item.name)}</strong>
          <small>${context.layout} #${context.index}</small>`,
      compact: (item) => html`${String(item.name)}`,
    };
    element.data = products(9);
  },
});
