import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F11',
  'Loading and empty states',
  'The menu shows a loading message, then your empty content.',
  {
    setup: async ({ d }) => {
      d.items = undefined;
      d.emptyMessage = 'Nothing to show yet';
      d.loadItems = async () => {
        await new Promise((done) => setTimeout(done, 900));
        return [];
      };
    },
    code: "d.items = undefined;\nd.emptyMessage = 'Nothing to show yet';\nd.loadItems = async () => { await new Promise((done) => setTimeout(done, 900)); return []; };",
  },
);
