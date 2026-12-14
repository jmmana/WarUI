import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { html } from 'lit';

const rowsOf = (count: number, label = 'Row') =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${label} ${i + 1}`,
    group: i % 3,
  }));
void html;
const logSelection = (
  list: { addEventListener: (n: string, f: (e: Event) => void) => void },
  log: (m: string) => void,
) =>
  list.addEventListener('selectionChange', (event) => {
    const d = (
      event as CustomEvent<{ keys: number[]; reason: string; source: string }>
    ).detail;
    log(
      `${d.keys.length} selected [${d.keys.slice(0, 8).join(', ')}] (${d.reason}, ${d.source})`,
    );
  });

export default datalistExample({
  id: 'DATA-A03-F10',
  title: 'Programmatic selection API',
  expected:
    'Each API call updates the selection and reports reason and source.',
  controls: [],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(50, 'Invoice');
    list.selectionMode = 'multiple';
    logSelection(list, log);
    button('Select overdue', () => list.selectKeys([3, 7, 11, 19]));
    button('Select range 5 to 15', () => list.selectRange(5, 15));
    button('Invert', () =>
      list.selectKeys(
        (list.items as { id: number }[])
          .map((i) => i.id)
          .filter((id) => !list.isSelected(id)),
      ),
    );
    button('Clear', () => list.clearSelection());
  },
});
