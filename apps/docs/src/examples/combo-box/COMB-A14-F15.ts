import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A14-F15',
  'Warning Catalogue and Suppression Controls',
  'Warnings have codes; suppress-warnings silences chosen ones.',
  [
    ['label', ''],
    ['dev-warnings', true],
    ['checkboxes', true],
    ['suppress-warnings', 'no-label'],
  ],
  {
    setup: (box) => {
      const note = box.ownerDocument.createElement('pre');
      note.textContent = 'no-label is suppressed; shown: ';
      box.addEventListener('war-warning', (e) => {
        note.textContent += (e as CustomEvent<{ code: string }>).detail.code;
      });
      queueMicrotask(() => box.after(note));
    },
  },
);
