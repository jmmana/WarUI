import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F02',
  title: 'Status icon',
  description: 'Each intent has an icon; slot="icon" replaces it.',
  expectedBehavior: 'The icon is a custom bell.',
  attributes: [['intent', 'warning']],
  configure(dialog) {
    demoElement(dialog, 'span', '🔔', { slot: 'icon' });
  },
});
