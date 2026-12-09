import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F18',
  'Request Customization Hooks',
  'prepareRequest rewrites each request: here it trims and caps the query.',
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
      box.prepareRequest = (context) => ({
        query: context.query.trim().slice(0, 3),
      });
      box.dataSource = ({ query }) => {
        load(`query "${query}"`);
        return countries.filter((n) =>
          n.toLowerCase().includes(query.toLowerCase()),
        );
      };
    },
  },
);
