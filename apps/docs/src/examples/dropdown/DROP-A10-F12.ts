import { chooseItem, itemLabels, openDropdown } from '@warlockcode/warui';
import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F12',
  'Testing utilities per framework',
  'Helpers that use only the public API, so the same test works in React, Angular, Vue and Blazor test runners.',
  {
    setup: ({ drop, stage, el, button, log }) => {
      button('run helpers', () => {
        void (async () => {
          await openDropdown(drop);
          log(`labels: ${itemLabels(drop).join(', ')}`);
          const detail = await chooseItem(drop, 'rename');
          log(`chose: ${detail?.id}`);
        })();
      });
    },
    code: "import { openDropdown, itemLabels, chooseItem } from '@warlockcode/warui';\nawait openDropdown(drop);\nexpect(itemLabels(drop)).toContain('Rename');\nawait chooseItem(drop, 'rename');",
  },
);
