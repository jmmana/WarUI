import { popoverTestUtils } from '@warlockcode/warui';
import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F12',
  'Testing utilities per framework',
  'Helpers use only the public API and visible names, so the same test runs in every framework runner.',
  {
    attributes: [['pattern', 'menu']],
    setup: ({ pop, stage, el, button, log }) => {
      pop.items = [
        { id: 'a', label: 'Alpha' },
        { id: 'b', label: 'Beta' },
      ];
      pop.addEventListener('war-select', () => log('war-select'));
      button(
        'interact(open)',
        () =>
          void popoverTestUtils
            .interact(pop, 'open')
            .then(() => log(`text: ${popoverTestUtils.readText(pop)}`)),
      );
      button(
        'choose("Beta")',
        () =>
          void popoverTestUtils
            .choose(pop, 'Beta')
            .then((ok) => log(`chose: ${ok}`)),
      );
    },
    code: "await popoverTestUtils.interact(pop, 'open');\\nexpect(popoverTestUtils.readText(pop)).toContain('Alpha');\\nawait popoverTestUtils.choose(pop, 'Beta');",
  },
);
