import { selectInlineListbox } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F23',
  'Inline listbox mode (non-popup)',
  'Always open, in flow, with no positioning.',
  {
    attributes: [['label', 'Inline listbox mode (non-popup)']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectInlineListbox('inline'),
        selectInlineListbox('popup'),
      ]),
  },
);
