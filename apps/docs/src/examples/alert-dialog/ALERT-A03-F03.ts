import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F03',
  title: 'Three actions',
  description: 'secondary-label adds a third button that runs secondaryAction.',
  expectedBehavior: 'Archive closes with reason secondary.',
  attributes: [['secondary-label', 'Archive']],
  configure(dialog, _status, stage) {
    dialog.secondaryAction = () => {
      stage.textContent = 'Archived';
    };
  },
});
