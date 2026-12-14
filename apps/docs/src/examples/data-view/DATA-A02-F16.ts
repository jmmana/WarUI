import { html } from 'lit';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F16',
  title: 'Sticky header and footer',
  expected:
    'Header and footer stay pinned while items scroll; a shadow appears once content has scrolled under the header.',
  controls: [
    check('header', 'Sticky header', true),
    check('footer', 'Sticky footer', true),
  ],
  attributes: (values) => [
    ['layout', 'table'],
    ['scroll-container', 'internal'],
    ...(values.header === false ? [] : ([['sticky-header', true]] as const)),
    ...(values.footer === false ? [] : ([['sticky-footer', true]] as const)),
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.stickyHeader = values.header !== false;
    element.stickyFooter = values.footer !== false;
    element.scrollContainer = 'internal';
    element.rowColumns = [
      { field: 'name', header: 'Product' },
      { field: 'price', header: 'Price', align: 'end' },
    ];
    element.headerTemplate = () => html`<strong>Products</strong>`;
    element.footerTemplate = () => html`<span>Showing 100 items</span>`;
    element.data = products(100);
  },
});
