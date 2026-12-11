import { isolateSelectLabel } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A29-F23',
  'Bidi Isolation of Labels Against Visual Spoofing',
  'Labels are isolated and override characters removed.',
  {
    attributes: [['label', 'Bidi Isolation of Labels Against Visual Spoofing']],
    options: ['One', 'Two', 'Three'],
    state: () => `JSON.stringify(isolateSelectLabel('invoice‮gpj.exe'))`,
  },
);
