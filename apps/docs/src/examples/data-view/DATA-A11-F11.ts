import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { partReference } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A11-F11',
  title: 'Part-based styling hooks',
  expected:
    'Every element carries a documented part name and data-part. partClassNames adds classes and partStyles scopes declarations to the chosen part only.',
  controls: [choice('part', 'part', 'row', ['row', 'cell', 'toolbar'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.keyField = 'id';
    const part = String(values.part);
    element.theme = {
      partClassNames: { [part]: 'custom-part' },
      partStyles: { [part]: 'letter-spacing: 0.05em' },
    };
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    log(`${partReference().length} documented parts`);
  },
});
