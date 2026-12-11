import { toNativeSelect, fromNativeSelect } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F07',
  'Optional Native Select Fallback',
  'Mirror the options into a native select; value shape is unchanged.',
  {
    attributes: [['label', 'Optional Native Select Fallback']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `value: ${String(fromNativeSelect(toNativeSelect([{ label: 'A', value: 'a' }], ['a'], false)))}`,
  },
);
