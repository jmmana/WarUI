import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A02-F20',
  'Result-count announcements',
  'The result count is announced in a status region; the line below mirrors what screen readers hear. Type "an".',
  [],
  {
    setup(box) {
      const note = box.ownerDocument.createElement('output');
      note.style.display = 'block';
      const say = (text: string) => {
        note.textContent = text;
      };
      queueMicrotask(() => box.after(note));
      const read = () =>
        setTimeout(() => {
          say(
            `status: ${box.shadowRoot?.querySelector('[part=status]')?.textContent?.trim()}`,
          );
        }, 400);
      box.addEventListener('war-input', read);
    },
  },
);
