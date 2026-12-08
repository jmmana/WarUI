import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A05-F12',
  'Descriptions of change over time',
  'describeChanges() says what changed since the last call.',
  {
    setup: ({ d, log, button }) => {
      button('describeChanges()', () => log(d.describeChanges()));
      button('Add an entry', () => {
        d.items = [
          ...(d.items ?? []),
          { id: `x${d.items?.length}`, label: 'Archive' },
        ];
      });
    },
    code: "button('describeChanges()', () => log(d.describeChanges()));\nbutton('Add an entry', () => { d.items = [...(d.items ?? []), { id: `x${d.items?.length}`, label: 'Archive' }]; });",
  },
);
