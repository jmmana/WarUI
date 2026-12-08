import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F12',
  'Async items and lazy loading',
  'loadItems fetches the entries when the menu opens.',
  {
    setup: async ({ d, log }) => {
      d.items = undefined;
      d.loadItems = async () => {
        log('loading');
        await new Promise((done) => setTimeout(done, 400));
        return [
          { id: 'a', label: 'Loaded entry A' },
          { id: 'b', label: 'Loaded entry B' },
        ];
      };
    },
    code: "d.items = undefined;\nd.loadItems = async () => {\n  log('loading');\n  await new Promise((done) => setTimeout(done, 400));\n  return [{ id: 'a', label: 'Loaded entry A' }, { id: 'b', label: 'Loaded entry B' }];\n};",
  },
);
