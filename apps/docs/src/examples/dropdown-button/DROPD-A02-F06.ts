import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F06',
  'Async action handlers',
  'itemAction may return a promise; the button stays busy and errors are reported.',
  {
    setup: async ({ d, log }) => {
      d.itemAction = async (item) => {
        await new Promise((done) => setTimeout(done, 800));
        if (item.id === 'delete') throw new Error('Not allowed');
        log(`${item.label} finished`);
      };
    },
    code: "d.itemAction = async (item) => {\n  await new Promise((done) => setTimeout(done, 800));\n  if (item.id === 'delete') throw new Error('Not allowed');\n  log(`${item.label} finished`);\n};",
  },
);
