import {
  WarColorPickerCellEditor,
  WarColorPickerHost,
} from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F16',
  title: 'Virtualized table cell editor integration',
  expected:
    'Enter opens the shared editor on a cell, commits are attributed to the row id and a scrolled-out edit settles exactly once.',
  controls: [
    choice('commitOn', 'commitOn', 'enter', ['blur', 'enter', 'navigate']),
    check('cancel', 'cancelOnEscape', true),
  ],
  setup(e, v, log, button) {
    e.panels = ['area'];
    const host = new WarColorPickerHost(e.ownerDocument);
    const editor = new WarColorPickerCellEditor({
      host,
      commitOn: v.commitOn as 'blur' | 'enter' | 'navigate',
      cancelOnEscape: Boolean(v.cancel),
      onCommit: (d) => log(`commit row ${d.rowId}: ${d.value}`),
      onCancel: (d) => log(`cancel row ${d.rowId}: ${d.value}`),
    });
    const cell = e.ownerDocument.createElement('button');
    cell.textContent = 'row 1042';
    cell.addEventListener('click', () =>
      editor.edit(1042, cell, 'hsl(200, 60%, 50%)'),
    );
    cell.addEventListener('keydown', (ev) => editor.key(ev));
    e.after(cell);
    button('Scroll out', () => {
      cell.remove();
      editor.checkAttached();
    });
  },
});
