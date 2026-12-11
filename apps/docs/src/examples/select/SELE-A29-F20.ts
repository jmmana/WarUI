import { toNativeSelect } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F20',
  'Progressive Enhancement from Native Select',
  'Native select markup upgrades to WarSelect with the same values.',
  {
    attributes: [['label', 'Progressive Enhancement from Native Select']],
    options: ['One', 'Two', 'Three'],
    state: () => `'native select is the base; the element upgrades it'`,
  },
);
