import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F08',
  'Error boundaries and recovery',
  'The first load fails; Retry recovers.',
  {
    setup: ({ drop }) => {
      drop.items = undefined;
      let tries = 0;
      drop.loadItems = () =>
        tries++
          ? Promise.resolve([{ id: 'ok', label: 'Recovered' }])
          : Promise.reject(new Error('offline'));
    },
    code: "drop.items = undefined;\nlet tries = 0;\ndrop.loadItems = () => (tries++ ? Promise.resolve([{ id: 'ok', label: 'Recovered' }]) : Promise.reject(new Error('offline')));",
  },
);
