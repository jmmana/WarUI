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
  id: 'DATA-A03-F09',
  title: 'Controlled versus uncontrolled selection',
  expected:
    'A controlled list only changes when the host applies the proposed keys; it can also refuse changes.',
  controls: [
    check('controlled', 'Controlled', true),
    check('reject', 'Reject every other change', false),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(10, 'Item');
    list.selectionMode = 'multiple';
    list.selectionControlled = !!values.controlled;
    list.selectedKeys = [2];
    let count = 0;
    list.addEventListener('selectionChange', (event) => {
      count++;
      const keys = (event as CustomEvent<{ keys: number[] }>).detail.keys;
      if (list.selectionControlled && !(values.reject && count % 2 === 0))
        list.selectedKeys = keys;
      log(`keys ${JSON.stringify(list.selectedKeys)}`);
    });
    button('Reset defaultSelectedKeys', () => {
      list.defaultSelectedKeys = [1, 2];
    });
  },
});
