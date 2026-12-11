import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F28',
  'Discoverable keyboard shortcut help',
  'With key-help, Shift+? lists the active shortcuts, including custom bindings.',
  [['key-help', '']],
  {
    setup: (f) => {
      f.keyBindings = { selectAll: ['Mod+Shift+A'] };
    },
    actions: [['Shift+?', (f) => pressKey(f, '?', { shiftKey: true })]],
  },
);
