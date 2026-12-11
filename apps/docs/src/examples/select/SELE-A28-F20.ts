import { selectWrapperTabs } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F20',
  'Framework wrapper source tabs',
  'Prop and event naming per wrapper.',
  {
    attributes: [['label', 'Framework wrapper source tabs']],
    options: ['One', 'Two', 'Three'],
    state: () => JSON.stringify(selectWrapperTabs('max-height', 'change')),
  },
);
