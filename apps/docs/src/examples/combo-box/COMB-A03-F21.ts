import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F21',
  'Offline-Friendly Behaviour',
  'Go offline: cached queries still answer and new ones report the problem.',
  [['error-text', 'You are offline']],
  {
    options: [],
    setup: (box) => {
      const calls = box.ownerDocument.createElement('p');
      let count = 0;
      const load = (label: string) => {
        calls.textContent = `${++count} request(s): ${label}`;
      };
      queueMicrotask(() => box.after(calls));
      let offline = false;
      box.sourceOptions = { cache: true, isOffline: () => offline };
      box.dataSource = ({ query }) => {
        load(query);
        return countries.filter((n) =>
          n.toLowerCase().includes(query.toLowerCase()),
        );
      };
      box.addEventListener('toggle-offline', () => {
        offline = !offline;
      });
    },
    actions: [
      [
        'Toggle offline',
        (box) => {
          box.dispatchEvent(new Event('toggle-offline'));
        },
      ],
    ],
  },
);
