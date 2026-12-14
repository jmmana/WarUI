import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { memoryPresetStorage } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A04-F18',
  title: 'Saved filter presets',
  expected:
    'Save current view stores a named preset. Applying one replaces the query state in one change, and Modified appears when the view drifts from it.',
  controls: [choice('default', 'defaultPresetId', '', ['', 'open-only'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.facets = [{ field: 'status', label: 'Status', type: 'checkbox' }];
    element.presetStorage = memoryPresetStorage();
    element.presets = [
      {
        id: 'open-only',
        name: 'Open deals',
        state: { facets: { status: ['open'] } },
      },
      { id: 'won', name: 'Won deals', state: { facets: { status: ['won'] } } },
    ];
    element.defaultPresetId = String(values.default ?? '');
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Deal ${id}`,
      status: ['open', 'won', 'lost'][id % 3],
    }));
  },
});
