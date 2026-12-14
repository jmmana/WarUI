import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F13',
  title: 'RTL-mirrored pager',
  expected:
    'The pager keeps a logical DOM order (previous before next); direction mirrors it and flips the arrow icons. Page numbers and totals use the locale digits.',
  controls: [
    choice('locale', 'locale', 'ar-EG', ['ar-EG', 'he', 'en-US', 'hi-IN']),
    choice('dir', 'dir', 'auto', ['ltr', 'rtl', 'auto']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['locale', String(values.locale)],
    ['dir', String(values.dir)],
  ],
  setup(element) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.data = Array.from({ length: 120 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
    element.paging = { pageSize: 10, pageSizeOptions: [10, 25, 50] };
  },
});
