import { selectAssertAria } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F15',
  'ARIA contract assertion helper',
  'Returns the contract violations for a state.',
  {
    attributes: [['label', 'ARIA contract assertion helper']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectAssertAria(
          {
            role: 'combobox',
            expanded: 'true',
            controls: 'lb',
            activedescendant: 'o1',
          },
          true,
        ),
        selectAssertAria({ role: 'button', expanded: 'false' }, true, true),
      ]),
  },
);
