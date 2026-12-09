import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F09',
  'Response Caching',
  'Type, erase and type the same text: the cached answer needs no new request.',
  [],
  {
    options: [],
    setup: (box) => {
      const calls = box.ownerDocument.createElement('p');
      let count = 0;
      const load = (label: string) => {
        calls.textContent = `${++count} request(s): ${label}`;
      };
      queueMicrotask(() => box.after(calls));
      box.sourceOptions = { cache: true };
      box.dataSource = ({ query }) => {
        load(query);
        return countries.filter((n) =>
          n.toLowerCase().includes(query.toLowerCase()),
        );
      };
    },
  },
);
