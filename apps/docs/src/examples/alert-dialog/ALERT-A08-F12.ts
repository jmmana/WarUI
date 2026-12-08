import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F12',
  title: 'Cooldown',
  description: 'cooldown-ms ignores show() right after closing.',
  expectedBehavior: 'Reopening at once does nothing for five seconds.',
  attributes: [['cooldown-ms', '5000']],
});
