import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A03-F02',
  title: 'Separate templates per layout',
  expected:
    'Each layout renders its own template; a layout without one falls back to itemTemplate.',
  controls: [choice('layout', 'Layout', 'grid', ['list', 'grid', 'compact'])],
  attributes: (values) => [['layout', String(values.layout ?? 'grid')]],
  setup(element, values) {
    element.keyField = 'id';
    element.layout = (values.layout ?? 'grid') as 'list' | 'grid' | 'compact';
    element.itemTemplate = (item) => html`<span>${String(item.name)}</span>`;
    element.layoutTemplates = {
      grid: (item) =>
        html`<strong>${String(item.name)}</strong><br />Grid card`,
    };
    element.data = products(9);
  },
});
