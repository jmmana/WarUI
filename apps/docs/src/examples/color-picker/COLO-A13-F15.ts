import { createCellEditorBridge, validators } from '@warlockcode/warui';
import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A13-F15',
  title: 'WarGrid cell editor',
  expected:
    'Typing starts the edit with that character, an invalid value cancels after end and committed values are normalized to the configured format.',
  controls: [
    check('popup', 'popup', true),
    choice('format', 'format', 'hex', ['hex', 'rgb', 'hsl']),
    check('alpha', 'reject alpha (validator)'),
  ],
  setup(e, v, log, button) {
    e.panels = ['area'];
    const calls: string[] = [];
    const editor = createCellEditorBridge(
      {
        popup: Boolean(v.popup),
        format: v.format as 'hex',
        validate: v.alpha ? validators.noAlpha() : undefined,
      },
      (c) => calls.push(c),
    );
    const box = e.ownerDocument.createElement('div');
    e.after(box);
    editor.mount(box, 'hsl(210, 60%, 50%)');
    editor.afterGuiAttached();
    editor.focus();
    button('Commit', () =>
      log(
        `${editor.getValue()} cancelAfterEnd=${String(editor.isCancelAfterEnd())}\n${calls.join(' > ')}`,
      ),
    );
    button('Destroy', () => editor.destroy());
  },
});
