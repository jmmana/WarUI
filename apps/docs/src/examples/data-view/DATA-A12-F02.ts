import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A12-F02',
  title: 'Selective State Slices',
  expected:
    'include and exclude pick slices for getState and setState. stateOptions.slices limits change detection so only chosen slices raise state-change.',
  controls: [
    choice('slice', 'slice', 'selection', ['selection', 'sort', 'layout']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.stateOptions = { slices: ['selection', 'sort'] };
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.addEventListener('war-state-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail.changed)),
    );
    button('Get slice', () =>
      log(
        JSON.stringify(element.getState({ include: [values.slice as 'sort'] })),
      ),
    );
  },
});
