import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A07-F10',
  'Live-Region Result Count Announcements',
  'Matches are counted in a polite live region, mirrored below. Type "an".',
  [],
  {
    setup(box) {
      const note = box.ownerDocument.createElement('output');
      note.style.display = 'block';
      const say = (text: string) => {
        note.textContent = text;
      };
      queueMicrotask(() => box.after(note));
      box.addEventListener('war-input', () => {
        setTimeout(() => {
          say(
            `announced: ${box.shadowRoot?.querySelector('[part=status]')?.textContent?.trim()}`,
          );
        }, 400);
      });
    },
  },
);
