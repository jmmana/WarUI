import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A09-F08',
  title: 'Wizard steps',
  description: 'steps shows several screens in one dialog with Next and Back.',
  expectedBehavior: 'Advance through three steps.',
  configure(dialog) {
    dialog.steps = [
      { heading: 'Step 1', description: 'Review the data.' },
      { heading: 'Step 2', description: 'Notify the team.' },
      { heading: 'Step 3', description: 'Delete.' },
    ];
  },
});
