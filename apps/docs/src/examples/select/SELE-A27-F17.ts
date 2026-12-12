import { selectSerialize } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F17',
  'Stable DOM snapshot serializer',
  'Volatile attributes are stripped.',
  {
    attributes: [['label', 'Stable DOM snapshot serializer']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      selectSerialize(
        '<div style="top:1px" class="a is-open b">  <i></i> </div>',
      ),
  },
);
