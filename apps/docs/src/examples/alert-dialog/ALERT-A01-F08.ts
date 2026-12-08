import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F08',
  title: 'Scroll lock',
  description:
    'The page stops scrolling while the dialog is open and the scrollbar gutter is compensated. no-scroll-lock opts out.',
  expectedBehavior: 'The page behind does not scroll.',
  configure(dialog, status, stage) {
    demoButton(stage, 'Toggle scroll lock', () => {
      dialog.scrollable = !dialog.scrollable;
      status.value = dialog.scrollable ? 'Page can scroll' : 'Page is locked';
    });
  },
});
