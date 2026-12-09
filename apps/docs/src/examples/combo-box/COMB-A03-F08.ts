import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F08',
  'Stale Request Cancellation',
  'Each new query aborts the previous request. Type quickly and read which queries were cancelled.',
  [['debounce', '0']],
  {
    setup(box) {
      const note = box.ownerDocument.createElement('output');
      note.style.display = 'block';
      const say = (text: string) => {
        note.textContent = text;
      };
      queueMicrotask(() => box.after(note));
      const cancelled: string[] = [];
      box.dataSource = ({ query, signal }) =>
        new Promise<string[]>((resolve) => {
          const timer = setTimeout(() => resolve(countries), 800);
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            cancelled.push(query);
            say(`aborted: ${cancelled.join(', ')}`);
          });
        });
    },
  },
);
