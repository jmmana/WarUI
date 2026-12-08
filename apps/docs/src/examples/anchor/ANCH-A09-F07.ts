import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F07',
  'Error boundaries and recovery',
  'A failed load offers a retry.',
  {
    setup: ({ d, button }) => {
      let attempts = 0;
      d.loadItems = async () => {
        if (!attempts++) throw new Error('offline');
        return [{ id: 'usage', label: 'Loaded on retry' }];
      };
      button('retry()', () => d.retry());
    },
    code: "let attempts = 0;\nd.loadItems = async () => { if (!attempts++) throw new Error('offline'); return [{ id: 'usage', label: 'Loaded on retry' }]; };\nbutton('retry()', () => d.retry());",
  },
);
