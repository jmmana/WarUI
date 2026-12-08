import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F03',
  title: 'Focus restoration',
  description:
    'On close, focus returns to the trigger, or to fallback-focus when it is gone.',
  expectedBehavior: 'After Cancel the Open dialog button has focus.',
});
