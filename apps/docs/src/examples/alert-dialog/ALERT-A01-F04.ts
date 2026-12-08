import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F04',
  title: 'Escape policy',
  description: 'Escape cancels unless close-on-escape is false.',
  expectedBehavior: 'Escape does nothing here; use Cancel.',
  attributes: [['close-on-escape', 'false']],
});
