import { popupInlineAlign } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F14',
  'RTL dropdown positioning and scrollbar side',
  'The popup aligns to the inline-end edge in RTL.',
  {
    attributes: [['label', 'RTL dropdown positioning and scrollbar side']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `rtl: ${popupInlineAlign('rtl')}, ltr: ${popupInlineAlign('ltr')}`,
  },
);
