import { colorpickerExample } from '../../lib/color-picker-example.js';
import { check, choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A03-F15',
  title: 'Paste the whole value through a button or shortcut',
  expected:
    'The paste button reads the clipboard only after a click. Ctrl or Cmd+V on the picker applies the pasted text. Invalid text logs invalidInput and shows a message without changing the color, and when several colors are pasted the first one is used.',
  controls: [
    check('button', 'showPasteButton', true),
    check('shortcut', 'pasteShortcut', true),
    choice('permission', 'clipboardReadPermission', 'prompt', [
      'prompt',
      'never',
    ]),
  ],
  setup(e, v, log) {
    e.panels = ['area', 'inputs'];
    e.showHexField = true;
    e.showPasteButton = Boolean(v.button);
    e.pasteShortcut = Boolean(v.shortcut);
    e.clipboardReadPermission =
      v.permission as typeof e.clipboardReadPermission;
    for (const name of ['paste', 'invalidInput', 'valueChange'])
      e.addEventListener(name, (event) =>
        log(`${name} ${JSON.stringify((event as CustomEvent).detail ?? '')}`),
      );
    e.defaultValue = { h: 220, s: 75, v: 80 };
  },
});
