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
  id: 'DATA-A03-F21',
  title: 'Selection bar and announcements',
  expected:
    'The bar appears with the first selection; announcements describe the count.',
  controls: [
    choice('position', 'Bar position', 'sticky', ['top', 'bottom', 'sticky']),
    check('announce', 'Announce changes', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(312, 'Task');
    list.selectionMode = 'multiple';
    list.checkboxSelection = true;
    list.selectionBarPosition = values.position as 'top' | 'bottom' | 'sticky';
    list.announceSelectionChanges = !!values.announce;
    list.selectionAnnouncementFormatter = ({ count, total }) =>
      `${count} of ${total} selected`;
    logSelection(list, log);
  },
});
