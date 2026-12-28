import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A14-F07',
  title: 'Method console',
  expected:
    'Every public method of the list can be picked, filled from a form made from its types and run. A value the type does not take is refused before the call. The returned value or the resolved promise is shown, and the events the call sends are listed with their payload.',
  controls: [check('value', 'Show the return value', true)],
  attributes: () => [
    ['selection-mode', 'multiple'],
    ['searchable', true],
  ],
  setup(element, values) {
    element.style.blockSize = '20rem';
    element.keyField = 'id';
    element.data = Array.from({ length: 1000 }, (_, id) => ({
      id,
      name: `Item ${id}`,
    }));
    const target = element.parentElement!;
    // The form and the reference it is made from load on this page only.
    void import('../../lib/data-view-console/view.js').then(
      ({ renderConsole }) =>
        renderConsole(target, element, Boolean(values.value)),
    );
  },
});
