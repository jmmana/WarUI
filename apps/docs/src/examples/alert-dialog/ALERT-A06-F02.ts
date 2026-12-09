import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F02',
  title: 'Light, dark and elevated surfaces',
  description:
    'Colors come from theme tokens; elevated uses the raised surface.',
  expectedBehavior: 'The dialog follows the portal theme.',
  attributes: [['elevated', true]],
});
