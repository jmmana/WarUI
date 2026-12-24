import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F03',
  title: 'Multiple selection with Ctrl/Cmd toggle',
  expected:
    'Ctrl or Cmd click toggles items and a plain click replaces the selection.',
  controls: [
    choice('behavior', 'Plain click', 'replace', ['replace', 'toggle']),
    choice('simulatePlatform', 'Platform', 'auto', ['auto', 'mac', 'windows']),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      selectionBehavior: values.behavior as 'replace' | 'toggle',
      modifierKeyResolver:
        values.simulatePlatform === 'auto'
          ? undefined
          : (event) => ({
              toggle: Boolean(
                values.simulatePlatform === 'mac'
                  ? event.metaKey
                  : event.ctrlKey,
              ),
              range: Boolean(event.shiftKey),
            }),
    };
    element.addEventListener('war-selection-change', () =>
      log(`${element.selectedKeys.length} selected`),
    );
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Row ${id + 1}`,
    }));
  },
});
