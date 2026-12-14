import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F01',
  title: 'Mode-aware ARIA role selection',
  expected:
    'With auto, a list without selection is list/listitem, a selectable list is listbox/option, and cards or interactive content use grid. roleChange fires once per change.',
  controls: [
    choice('layout', 'layout', 'list', ['list', 'grid']),
    choice('selection', 'selectionMode', 'none', [
      'none',
      'single',
      'multiple',
    ]),
    choice('a11yRole', 'a11yRole', 'auto', ['auto', 'list', 'listbox', 'grid']),
    choice('interactive', 'itemInteractive', 'off', ['on', 'off']),
  ],
  attributes: (values) => [['layout', values.layout ?? 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = values.selection as 'none';
    element.a11yRole = values.a11yRole as 'auto';
    element.itemInteractive = values.interactive === 'on';
    element.addEventListener('war-role-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    element.data = Array.from({ length: 12 }, (_, id) => ({
      id,
      name: `Product ${id + 1}`,
    }));
    log(`resolved ${element.getResolvedRole()}`);
  },
});
