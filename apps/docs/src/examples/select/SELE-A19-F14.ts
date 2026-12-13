import { needsSelectDismissConfirm } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F14',
  'Gesture-Safe Dismissal with Pending Changes',
  'Pending edits ask for confirmation instead of being dropped.',
  {
    attributes: [['label', 'Gesture-Safe Dismissal with Pending Changes']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `pending: ${String(needsSelectDismissConfirm(['a'], []))}, clean: ${String(needsSelectDismissConfirm(['a'], ['a']))}`,
  },
);
