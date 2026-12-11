import { selectHaptic } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F21',
  'Pressed-State Feedback and Optional Haptics',
  'Haptics are opt in and only where the Vibration API exists.',
  {
    attributes: [['label', 'Pressed-State Feedback and Optional Haptics']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `vibration: ${String(typeof navigator.vibrate === 'function')}, helper: ${typeof selectHaptic}`,
  },
);
