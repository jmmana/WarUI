import { selectResolveSlots } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F07',
  'Slots and slotProps on the styled component',
  'Swap one part and add props to another.',
  {
    attributes: [['label', 'Slots and slotProps on the styled component']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectResolveSlots(
          { trigger: 'button', option: 'li' },
          { option: 'my-option' },
          { trigger: { class: 'wide' } },
        ),
      ),
  },
);
