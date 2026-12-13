import { selectTestId } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F02',
  'Per-instance testid prefix and opt-out',
  'Prefix one instance or strip testids entirely.',
  {
    attributes: [['label', 'Per-instance testid prefix and opt-out']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectTestId('trigger', 'billing'),
        selectTestId('trigger', 'shipping'),
        selectTestId('trigger', '', false) ?? 'stripped',
      ]),
  },
);
