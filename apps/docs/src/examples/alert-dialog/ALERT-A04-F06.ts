import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F06',
  title: 'Impact checklist',
  description:
    'checklist lets the user leave entries out; the result lists the selected ones.',
  expectedBehavior: 'The status shows the selection.',
  configure(dialog, _status, stage) {
    dialog.checklist = ['Deployments', 'Logs', 'Backups'];
    dialog.confirmAction = ({ selected }) => {
      stage.textContent = `Removed: ${selected.join(', ')}`;
    };
  },
});
