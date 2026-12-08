import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F07',
  title: 'Native top layer',
  description: 'The dialog is a native dialog element shown with showModal().',
  expectedBehavior: 'It covers a sibling with a very high z-index.',
  configure(_dialog, _status, stage) {
    demoElement(stage, 'p', 'I have z-index 99999.', {
      style: 'position: relative; z-index: 99999',
    });
  },
});
