import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F20',
  'Stale-While-Revalidate Display',
  'A repeated query shows the old results at once while it is fetched again.',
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
      box.sourceOptions = { cache: true, staleWhileRevalidate: true };
      box.dataSource = async ({ query }) => {
        load(query);
        await new Promise((done) => setTimeout(done, 1000));
        return countries
          .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
          .map((n) => `${n} (v${count})`);
      };
    },
  },
);
