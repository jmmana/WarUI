import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A12-F02',
  'No layout reads on keystroke',
  'The readout counts layout reads while you type: it stays at 0.',
  {
    setup: (field) => {
      const note = field.ownerDocument.createElement('p');
      field.after(note);
      let reads = 0;
      const original = field.getBoundingClientRect.bind(field);
      field.getBoundingClientRect = () => {
        reads++;
        return original();
      };
      field.addEventListener('war-input', () => {
        note.textContent = 'layout reads: ' + reads;
      });
    },
  },
);
