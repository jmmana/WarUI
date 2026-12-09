import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A14-F14',
  'Dev-Mode Misconfiguration Warnings',
  'A field without a name and with multiple-only options reports warnings.',
  [
    ['label', ''],
    ['dev-warnings', true],
    ['checkboxes', true],
  ],
  {
    setup: (box) => {
      const note = box.ownerDocument.createElement('pre');
      box.addEventListener('war-warning', (e) => {
        note.textContent += `${(e as CustomEvent<{ code: string }>).detail.code}\n`;
      });
      queueMicrotask(() => box.after(note));
    },
  },
);
