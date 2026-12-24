import type { WarDataView } from '@warlockcode/warui';
import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F21',
  title: 'Selection persistence and restoration',
  expected:
    'The selection is written to the URL or session storage and restored after a reload; missing keys are reported. Persistence is off by default.',
  controls: [
    choice('selectionPersistence', 'Persistence', 'session', [
      'off',
      'url',
      'session',
    ]),
    choice('compressKeys', 'Compress keys', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    const configure = (element: WarDataView): void => {
      element.fieldMap = { title: 'name' };
      element.keyField = 'id';
      element.selectionMode = 'multiple';
      element.selectionOptions = {
        selectionPersistence: values.selectionPersistence as 'off',
        persistenceKey: 'demo-selection',
        compressKeys: values.compressKeys === 'on',
        onSelectionRestored: (result) =>
          log(`${result.restored} restored, ${result.missing} missing`),
      };
      element.data = Array.from({ length: 500 }, (_, id) => ({
        id,
        name: `Item ${id + 1}`,
      }));
    };
    configure(element);
    let current = element;
    button('Simulate reload', () => {
      const next = current.ownerDocument.createElement(
        'war-data-view',
      ) as unknown as WarDataView;
      next.setAttribute('layout', 'list');
      configure(next);
      current.replaceWith(next);
      current = next;
    });
  },
});
