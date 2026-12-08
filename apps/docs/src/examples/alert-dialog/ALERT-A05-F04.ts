import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F04',
  title: 'Inert background',
  description: 'A modal dialog makes the rest of the document inert.',
  expectedBehavior: 'The field behind cannot be focused or clicked.',
  configure(_dialog, _status, stage) {
    demoElement(stage, 'input', '', { 'aria-label': 'Background field' });
  },
});
