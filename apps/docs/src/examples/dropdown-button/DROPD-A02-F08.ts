import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F08',
  'Multi-select menu',
  'Several entries can be selected; the menu stays open.',
  {
    setup: ({ d }) => {
      d.multiple = true;
      d.items = [
        { id: 'bug', label: 'Bug' },
        { id: 'docs', label: 'Docs' },
        { id: 'feature', label: 'Feature' },
      ];
    },
    code: "d.multiple = true;\nd.items = [{ id: 'bug', label: 'Bug' }, { id: 'docs', label: 'Docs' }, { id: 'feature', label: 'Feature' }];",
  },
);
