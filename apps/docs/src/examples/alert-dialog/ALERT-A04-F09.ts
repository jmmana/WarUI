import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoEvents } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F09',
  title: 'Undo grace period',
  description:
    'undo-ms shows an Undo banner after confirming, then fires war-commit.',
  expectedBehavior: 'Confirm, then Undo within six seconds.',
  attributes: [['undo-ms', '6000']],
  configure(dialog, status) {
    demoEvents(dialog, status, 'war-undo', 'war-commit');
  },
});
