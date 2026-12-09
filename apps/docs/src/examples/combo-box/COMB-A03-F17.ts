import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F17',
  'Pluggable Data-Source Adapters',
  'Any object with a fetch method can be the source; this adapter reads an in-memory map.',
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
      const adapter = {
        fetch: (query: string) =>
          countries.filter((n) =>
            n.toLowerCase().includes(query.toLowerCase()),
          ),
      };
      box.dataSource = ({ query }) => {
        load('adapter');
        return adapter.fetch(query);
      };
    },
  },
);
