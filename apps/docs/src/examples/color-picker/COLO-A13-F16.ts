import { createCellEditorBridge } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F16',
  title: 'Generic cell editor contract for other data grids',
  expected:
    'A neutral harness calls the contract in the documented order and cleans up fully on destroy.',
  controls: [
    check('log', 'contract method log', true),
    check('popup', 'popup mode'),
  ],
  setup(e, v, log, button) {
    e.panels = ['area'];
    const calls: string[] = [];
    const editor = createCellEditorBridge({ popup: Boolean(v.popup) }, (c) =>
      calls.push(c),
    );
    const cell = e.ownerDocument.createElement('td');
    e.after(cell);
    editor.mount(cell, '#336699');
    editor.afterGuiAttached();
    editor.focus();
    button('Host commit', () => {
      editor.getValue();
      editor.isCancelAfterEnd();
      editor.destroy();
      if (v.log) log(calls.join(' > '));
    });
  },
});
