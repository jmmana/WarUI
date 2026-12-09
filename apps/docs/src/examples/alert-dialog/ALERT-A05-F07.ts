import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F07',
  title: 'Forced colors',
  description:
    'In forced-colors mode the surface and buttons use system colors and thick borders.',
  expectedBehavior:
    'Enable high contrast in the operating system or emulate it in DevTools.',
  attributes: [['intent', 'danger']],
});
