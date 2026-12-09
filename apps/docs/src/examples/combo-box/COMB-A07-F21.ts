import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F21',
  'Customizable Key Bindings with Conflict Detection',
  'Bind your own shortcuts; a binding that replaces a built-in key is reported.',
  [['dev-warnings', true]],
  {
    setup: (box) => {
      box.keyBindings = { 'alt+o': 'open', enter: 'close' };
      const note = box.ownerDocument.createElement('pre');
      box.addEventListener('war-warning', (e) => {
        note.textContent = (
          e as CustomEvent<{ message: string }>
        ).detail.message;
      });
      queueMicrotask(() => box.after(note));
    },
  },
);
