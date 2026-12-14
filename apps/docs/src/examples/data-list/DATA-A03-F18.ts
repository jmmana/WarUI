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
  id: 'DATA-A03-F18',
  title: 'Item context menu',
  expected:
    'Right-click targets the selection or selects the clicked item first; Escape closes and restores focus.',
  controls: [
    choice('selects', 'Context menu selects', 'auto', [
      'auto',
      'always',
      'never',
    ]),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.items = rowsOf(15, 'File');
    list.selectionMode = 'multiple';
    list.contextMenuSelects = values.selects as 'auto' | 'always' | 'never';
    list.renderContextMenu = ({ targetKeys, close }) =>
      html`<div>
        <button
          type="button"
          role="menuitem"
          ?disabled=${targetKeys.length > 1}
        >
          Rename</button
        ><button type="button" role="menuitem" @click=${close}>
          Delete ${targetKeys.length}
        </button>
      </div>`;
    list.addEventListener('itemContextMenu', (event) =>
      log(
        `targets ${JSON.stringify((event as CustomEvent<{ targetKeys: number[] }>).detail.targetKeys)}`,
      ),
    );
  },
});
