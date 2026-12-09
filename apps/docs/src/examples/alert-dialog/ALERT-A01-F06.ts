import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoEvents } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F06',
  title: 'Lifecycle hooks',
  description:
    'war-before-open, war-after-open, war-open-change (before close) and war-after-close.',
  expectedBehavior: 'The status lists the events in order.',
  configure(dialog, status) {
    demoEvents(
      dialog,
      status,
      'war-before-open',
      'war-after-open',
      'war-open-change',
      'war-after-close',
    );
  },
});
