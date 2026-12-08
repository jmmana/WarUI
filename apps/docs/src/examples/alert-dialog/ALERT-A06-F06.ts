import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F06',
  title: 'Bidirectional isolation',
  description: 'subject replaces {subject} inside a bdi element.',
  expectedBehavior:
    'The mixed-direction file name does not reorder the sentence.',
  configure(dialog) {
    dialog.subject = 'تقرير-2026.pdf';
    dialog.description = 'Delete {subject} (3 MB)?';
  },
});
