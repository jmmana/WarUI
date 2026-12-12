import { closeSelectOnBack } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F15',
  'Hardware and Browser Back Button Dismissal',
  'A history entry makes Back close the picker.',
  {
    attributes: [['label', 'Hardware and Browser Back Button Dismissal']],
    options: ['One', 'Two', 'Three'],
    state: () => `available: ${typeof closeSelectOnBack}`,
  },
);
