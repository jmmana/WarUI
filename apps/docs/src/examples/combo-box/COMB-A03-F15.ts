import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F15',
  'Refetch Triggers and Manual Refresh',
  'Changing the continent parameter fetches again; Refresh repeats the last request.',
  [],
  {
    options: [],
    setup: (box) => {
      const calls = box.ownerDocument.createElement('p');
      let count = 0;
      const load = (label: string) => {
        calls.textContent = `${++count} request(s): ${label}`;
      };
      queueMicrotask(() => box.after(calls));
      box.sourceOptions = { fetchOnFocus: true };
      box.dataSource = ({ query, params }) => {
        load(String(params ?? 'all'));
        return countries
          .filter((n) => n.toLowerCase().includes(query.toLowerCase()))
          .filter(
            (n) =>
              !params ||
              (params === 'americas') ===
                [
                  'Brazil',
                  'Canada',
                  'Colombia',
                  'Mexico',
                  'United States',
                ].includes(n),
          );
      };
    },
    actions: [
      [
        'Americas',
        (box) => {
          box.sourceParams = 'americas';
        },
      ],
      [
        'Elsewhere',
        (box) => {
          box.sourceParams = 'other';
        },
      ],
      [
        'Refresh',
        (box) => {
          box.refresh();
        },
      ],
    ],
  },
);
