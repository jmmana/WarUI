import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F09',
  title: 'Unload guard',
  description: 'guard-unload asks the browser to confirm leaving while open.',
  expectedBehavior: 'Reload with the dialog open.',
  attributes: [['guard-unload', true]],
});
