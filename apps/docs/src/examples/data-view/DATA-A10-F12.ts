import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F12',
  title: 'Full RTL layout mirroring',
  expected:
    'dir ltr, rtl or auto (from the locale) mirrors the layout through logical properties. Directional icons flip; logos and media do not.',
  controls: [
    choice('dir', 'dir', 'auto', ['ltr', 'rtl', 'auto']),
    choice('locale', 'locale', 'he', ['he', 'ar', 'fa', 'en']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['dir', String(values.dir)],
    ['locale', String(values.locale)],
  ],
  setup(element, _values, log) {
    element.keyField = 'id';
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
    log(`resolvedDir: ${element.resolvedDir}`);
  },
});
