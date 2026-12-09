import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F08',
  title: 'Keyboard shortcut',
  description: 'shortcut is enter or mod-enter and shows a hint on Confirm.',
  expectedBehavior: 'Press Ctrl or Cmd plus Enter.',
  attributes: [['shortcut', 'mod-enter']],
});
