import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F06',
  'Lazy loading of features',
  'The entries are fetched the first time the menu opens, not before.',
  {
    setup: ({ d, log, button }) => {
      let requests = 0;
      d.items = undefined;
      d.loadItems = async () => {
        log(`request ${++requests}`);
        return [{ id: 'a', label: 'Fetched on demand' }];
      };
      button('How many requests so far?', () => log(`requests: ${requests}`));
    },
    code: "let requests = 0;\nd.items = undefined;\nd.loadItems = async () => { log(`request ${++requests}`); return [{ id: 'a', label: 'Fetched on demand' }]; };\nbutton('How many requests so far?', () => log(`requests: ${requests}`));",
  },
);
