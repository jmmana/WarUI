import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A03-F03',
  title: 'Field-to-property mapping',
  expected:
    'Without fieldMap the API-shaped records render blank; turning it on fills title, subtitle and image from nested paths and accessors.',
  controls: [check('mapped', 'Use fieldMap', true)],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.data = Array.from({ length: 6 }, (_, id) => ({
      sku: `sku-${id}`,
      product_name: `Product ${id + 1}`,
      meta: { tagline: 'Hand made' },
      media: [{ url: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' }],
    }));
    if (values.mapped !== false)
      element.fieldMap = {
        key: 'sku',
        title: 'product_name',
        subtitle: 'meta.tagline',
        image: 'media.0.url',
        description: (item) => `SKU ${String(item.sku)}`,
      };
  },
});
