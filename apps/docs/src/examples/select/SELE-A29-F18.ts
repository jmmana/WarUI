import { selectInitialValuePolicy } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F18',
  'Unknown or Invalid Initial Value Policy',
  'Keep, clear or throw when the value matches no option.',
  {
    attributes: [['label', 'Unknown or Invalid Initial Value Policy']],
    options: ['One', 'Two', 'Three'],
    state: () => `String(selectInitialValuePolicy('zzz', ['a', 'b'], 'clear'))`,
  },
);
