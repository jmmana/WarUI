import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F04',
  'Asynchronous options',
  'The first load fails; Retry succeeds.',
  {
    setup: ({ drop }) => {
      drop.items = undefined;
      let tries = 0;
      drop.loadItems = () =>
        new Promise((done, fail) =>
          setTimeout(
            () =>
              tries++
                ? done([{ id: 'ok', label: 'Loaded item' }])
                : fail(new Error('offline')),
            600,
          ),
        );
    },
    code: "drop.items = undefined;\nlet tries = 0;\ndrop.loadItems = () => new Promise((done, fail) => setTimeout(() => (tries++ ? done([{ id: 'ok', label: 'Loaded item' }]) : fail(new Error('offline'))), 600));",
  },
);
