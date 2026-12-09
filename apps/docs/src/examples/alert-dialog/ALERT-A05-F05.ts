import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F05',
  title: 'Arrow keys in footer',
  description: 'Left and Right move between footer buttons.',
  expectedBehavior: 'Open and press the arrow keys.',
  attributes: [['secondary-label', 'Archive']],
});
