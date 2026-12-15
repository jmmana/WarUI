import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteDriver } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A21-F26',
  'Test harness and local debug hooks',
  'autoCompleteDriver types and picks options on the field; debug adds an event log.',
  [['debugEvents', true]],
  {
    actions: [
      [
        'Type "al" and pick Alpha',
        async (f) => {
          const driver = autoCompleteDriver(f);
          await driver.type('al');
          await driver.selectOption('Alpha');
          return (await f.getEventLog()).map((e) => e.name);
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
    },
  },
);
