import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F02',
  'Controlled single selection with value and onValueChange',
  'The host owns value: it listens to war-change and sets value. The buttons drive the field from outside.',
  [],
  {
    setup(box) {
      const note = box.ownerDocument.createElement('output');
      note.style.display = 'block';
      const say = (text: string) => {
        note.textContent = text;
      };
      queueMicrotask(() => box.after(note));
      for (const value of ['Japan', 'Mexico', '']) {
        const button = box.ownerDocument.createElement('button');
        button.type = 'button';
        button.textContent = `value = "${value}"`;
        button.addEventListener('click', () => {
          box.value = value;
          say(`host set ${value || '(empty)'}`);
        });
        queueMicrotask(() => note.after(button));
      }
    },
  },
);
