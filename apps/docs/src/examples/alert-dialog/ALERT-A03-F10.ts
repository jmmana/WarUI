import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F10',
  title: 'Declarative close',
  description: 'Any content with data-war-alert-close closes the dialog.',
  expectedBehavior: 'The link inside the body closes it.',
  configure(dialog) {
    demoElement(dialog, 'button', 'Decide later', {
      type: 'button',
      'data-war-alert-close': '',
    });
  },
});
