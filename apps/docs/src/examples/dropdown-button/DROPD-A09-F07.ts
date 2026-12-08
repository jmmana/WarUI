import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F07',
  'Error boundaries and recovery',
  'A failed load offers retry, and a broken template falls back to the label.',
  {
    setup: ({ d, make }) => {
      let attempts = 0;
      d.items = undefined;
      d.loadItems = async () => {
        if (!attempts++) throw new Error('offline');
        return [{ id: 'a', label: 'Loaded on retry' }];
      };
      const broken = make({ label: 'Broken template' });
      broken.itemTemplate = () => {
        throw new Error('template failed');
      };
    },
    code: "let attempts = 0;\nd.items = undefined;\nd.loadItems = async () => { if (!attempts++) throw new Error('offline'); return [{ id: 'a', label: 'Loaded on retry' }]; };\nconst broken = make({ label: 'Broken template' });\nbroken.itemTemplate = () => { throw new Error('template failed'); };",
  },
);
