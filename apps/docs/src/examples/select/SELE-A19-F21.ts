import { selectHaptic } from '@warlockcode/warui';
import { check, selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F21',
  'Pressed-State Feedback and Optional Haptics',
  'Haptics are opt in and only fire where the Vibration API exists.',
  {
    attributes: [['label', 'Pressed-State Feedback and Optional Haptics']],
    options: ['One', 'Two', 'Three'],
    setup: (element, target) => {
      const supported = typeof navigator.vibrate === 'function';
      const fired = selectHaptic();
      check(target, 'returns a boolean', typeof fired === 'boolean');
      check(
        target,
        'never fires without the Vibration API',
        supported || fired === false,
        `supported ${String(supported)}`,
      );
    },
  },
);
