import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';
import { defineWarAlertDialog } from '@warlockcode/warui';

export default alertDialogExample({
  featureId: 'ALERT-A07-F11',
  title: 'Scoped tag',
  description:
    'defineWarAlertDialog() registers the element under another name.',
  expectedBehavior: 'The second button opens a shop-alert-dialog.',
  configure(dialog, _status, stage) {
    defineWarAlertDialog('shop-alert-dialog');
    const scoped = stage.ownerDocument.createElement(
      'shop-alert-dialog',
    ) as typeof dialog;
    scoped.heading = 'I am a shop-alert-dialog';
    demoButton(stage, 'Open scoped', () => void scoped.show());
    stage.append(scoped);
  },
});
