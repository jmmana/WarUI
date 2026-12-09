import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F10',
  'In-Flight Request Deduplication',
  'The same query asked again while in flight reuses the running request.',
  [['debounce', '0']],
  {
    options: [],
    setup: (box) => {
      const calls = box.ownerDocument.createElement('p');
      let count = 0;
      const load = (label: string) => {
        calls.textContent = `${++count} request(s): ${label}`;
      };
      queueMicrotask(() => box.after(calls));
      box.sourceOptions = { dedupe: true };
      box.dataSource = async ({ query }) => {
        load(query);
        await new Promise((done) => setTimeout(done, 1500));
        return countries.filter((n) =>
          n.toLowerCase().includes(query.toLowerCase()),
        );
      };
    },
  },
);
