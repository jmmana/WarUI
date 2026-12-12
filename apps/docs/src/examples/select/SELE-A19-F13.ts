import { shouldDismissSelectSwipe } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F13',
  'Swipe-Down to Dismiss',
  'Distance or velocity past a threshold dismisses the sheet.',
  {
    attributes: [['label', 'Swipe-Down to Dismiss']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `long drag: ${String(shouldDismissSelectSwipe(220, 900, 500))}, short: ${String(shouldDismissSelectSwipe(20, 900, 500))}`,
  },
);
