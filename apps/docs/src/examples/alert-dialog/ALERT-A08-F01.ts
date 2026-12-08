import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A08-F01',
  title: 'Lazy mounting',
  description:
    'Nothing is rendered until the first open; unmount-on-close removes it again.',
  expectedBehavior: 'The status counts shadow children.',
  attributes: [['unmount-on-close', true]],
  configure(dialog, status, stage) {
    demoButton(stage, 'Inspect shadow root', () => {
      status.value = `${dialog.shadowRoot?.querySelectorAll('war-modal').length ?? 0} modal(s) mounted`;
    });
  },
});
