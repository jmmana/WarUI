import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F06',
  'Recent and favourite items',
  'Favourites stay on top and recently used entries are remembered.',
  {
    setup: ({ d }) => {
      d.recent = true;
      d.favorites = ['rename'];
    },
    code: "d.recent = true;\nd.favorites = ['rename'];",
  },
);
