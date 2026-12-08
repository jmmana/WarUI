import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A01-F08',
  'Destructive / danger action styling & confirmation guard hook',
  'Danger entries ask for confirmation and can be vetoed.',
  {
    setup: ({ split, log, button }) => {
      let locked = false;
      split.items = [
        {
          id: 'delete',
          label: 'Delete record',
          destructive: true,
          confirmMessage: 'Delete this record?',
        },
      ];
      split.onBeforeSelect = () => {
        if (locked) log('vetoed by onBeforeSelect');
        return !locked;
      };
      button('Toggle lock', () => log(`locked ${(locked = !locked)}`));
    },
    code: "let locked = false;\nsplit.items = [{ id: 'delete', label: 'Delete record', destructive: true, confirmMessage: 'Delete this record?' }];\nsplit.onBeforeSelect = () => {\n  if (locked) log('vetoed by onBeforeSelect');\n  return !locked;\n};\nbutton('Toggle lock', () => log(`locked ${(locked = !locked)}`));",
  },
);
