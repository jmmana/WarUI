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
  id: 'DATA-A12-F04',
  title: 'Overscan tuning and scroll frame-rate meter',
  expected: 'Sample frames while scrolling to compare window sizes.',
  controls: [choice('window', 'Window', '30', ['10', '30', '80'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(5000);
    list.virtualize = true;
    list.viewportCount = Number(values.window);
    button('Start meter', () => list.startFrameMeter());
    button('Stop and report', () => {
      list.stopFrameMeter();
      log(JSON.stringify(list.getPerfMetrics()));
    });
  },
});
