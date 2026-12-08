import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F12',
  title: 'Draggable header',
  description:
    'draggable-header lets the dialog be moved by its header or with the keyboard.',
  expectedBehavior: 'Drag the title.',
  attributes: [['draggable-header', true]],
});
