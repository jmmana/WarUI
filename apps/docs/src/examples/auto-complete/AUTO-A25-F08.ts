import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { autoCompleteDriver } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A25-F08',
  'Test-runner adapters',
  'autoCompleteDriver exposes type, press and selectOption; the Testing Library, Playwright and Cypress wrappers call the same methods.',
  [],
  {
    actions: [
      [
        'Type al and pick Alpha',
        async (f) => {
          const driver = autoCompleteDriver(f);
          await driver.type('al');
          await driver.selectOption('Alpha');
          return f.inputValue;
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
