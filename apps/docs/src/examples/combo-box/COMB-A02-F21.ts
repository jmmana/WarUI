import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A02-F21',
  'Filter strategy playground',
  'Switch the filter strategy and case sensitivity, then type to compare.',
  [],
  {
    setup(box) {
      const note = box.ownerDocument.createElement('output');
      note.style.display = 'block';
      const say = (text: string) => {
        note.textContent = text;
      };
      queueMicrotask(() => box.after(note));
      const choose = (label: string, apply: () => void) => {
        const button = box.ownerDocument.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => {
          apply();
          say(label);
        });
        queueMicrotask(() => note.before(button));
      };
      for (const mode of ['contains', 'startsWith'] as const)
        choose(mode, () => {
          box.filterMode = mode as typeof box.filterMode;
        });
      choose('case sensitive', () => {
        box.caseSensitive = !box.caseSensitive;
      });
    },
  },
);
