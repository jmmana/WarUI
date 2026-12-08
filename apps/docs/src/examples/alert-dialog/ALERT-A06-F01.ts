import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F01',
  title: 'Design tokens',
  description:
    '--war-alert-dialog-accent, -radius, -background, -color, -gap and -target.',
  expectedBehavior: 'The accent and radius are changed.',
  configure(dialog) {
    dialog.style.setProperty(
      '--war-alert-dialog-accent',
      'var(--war-color-success)',
    );
    dialog.style.setProperty('--war-alert-dialog-radius', '1.5rem');
  },
});
