import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { wait } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F08',
  title: 'Reduced motion',
  description:
    'With prefers-reduced-motion the dialog animation and spinner stop.',
  expectedBehavior: 'Emulate reduced motion in DevTools and open.',
  attributes: [['motion-preset', 'scale']],
  configure(dialog) {
    dialog.confirmAction = () => wait(2000);
  },
});
