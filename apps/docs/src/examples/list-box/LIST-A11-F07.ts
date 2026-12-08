import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A11-F07',
  'Error boundaries and recovery',
  'A failing service shows an error state with a retry.',
  {
    attributes: [
      ['label', 'Recovery'],
      ['searchable', true],
    ],
    setup: ({ s, button }) => {
      let fail = true;
      s.loadItems = async () => {
        if (fail) {
          fail = false;
          throw new Error('service unavailable');
        }
        return ['Recovered A', 'Recovered B'];
      };
      button('retry()', () => s.retry());
    },
    code: "let fail = true;\ns.loadItems = async () => { if (fail) { fail = false; throw new Error('service unavailable'); } return ['Recovered A', 'Recovered B']; };\nbutton('retry()', () => s.retry());",
  },
);
