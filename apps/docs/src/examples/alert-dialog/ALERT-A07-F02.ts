import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A07-F02',
  title: 'React controlled and uncontrolled',
  description: 'WarAlertDialog takes open and onOpenChange, or defaultOpen.',
  expectedBehavior: 'Open and close the dialog; the status follows.',
});
