import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F08',
  title: 'Affected items',
  description: 'items renders a counted, expandable list.',
  expectedBehavior: 'Expand the summary to see the files.',
  configure(dialog) {
    dialog.items = ['report.pdf', 'budget.xlsx', 'notes.md'];
  },
});
