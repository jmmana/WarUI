import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A02-F08',
  'Debounced filtering',
  'Typing waits 600 ms before the data source is called; the counter shows the number of requests.',
  [['debounce', '600']],
  {
    setup(box) {
      const note = box.ownerDocument.createElement('output');
      note.style.display = 'block';
      const say = (text: string) => {
        note.textContent = text;
      };
      queueMicrotask(() => box.after(note));
      let requests = 0;
      box.dataSource = ({ query }) => {
        say(`request ${++requests} for "${query}"`);
        return countries.filter((name) =>
          name.toLowerCase().includes(query.toLowerCase()),
        );
      };
    },
  },
);
