import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton, demoElement } from '../../lib/alert-dialog-demo.js';
import { warAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A09-F11',
  title: 'Custom content in promises',
  description: 'compose adds nodes to the dialog created by confirm().',
  expectedBehavior: 'The prompt contains a custom list.',
  configure(_dialog, _status, stage) {
    demoButton(stage, 'Confirm with content', () => {
      void warAlertDialog.confirm({
        heading: 'Deploy',
        compose: (made) => {
          const list = demoElement(made, 'ul');
          demoElement(list, 'li', 'api');
          demoElement(list, 'li', 'web');
        },
      });
    });
  },
});
