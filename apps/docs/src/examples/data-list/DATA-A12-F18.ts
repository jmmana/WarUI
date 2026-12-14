import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

type Row = { id: number; name: string; group: string; qty: number };
const rows = (count = 12): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
    qty: (i * 7) % 23,
  }));
void rows;

export default datalistExample({
  id: 'DATA-A12-F18',
  title: 'Adaptive performance mode for low-end devices',
  expected: 'The list picks lighter settings on constrained devices.',
  controls: [
    choice('mode', 'Mode', 'auto', ['auto', 'full', 'balanced', 'lite']),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(100);
    list.performanceMode = values.mode as 'auto' | 'full' | 'balanced' | 'lite';
    button('Settings', () =>
      log(
        JSON.stringify({
          mode: list.getPerformanceMode(),
          ...list.getPerfSettings(),
        }),
      ),
    );
  },
});
