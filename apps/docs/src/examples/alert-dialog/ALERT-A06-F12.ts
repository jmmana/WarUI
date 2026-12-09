import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F12',
  title: 'Runtime language change',
  description:
    'Changing lang or dir updates an open dialog without closing it.',
  expectedBehavior: 'Press Switch language while it is open.',
  configure(dialog) {
    demoButton(dialog, 'Switch language', () => {
      const spanish = dialog.lang !== 'es';
      dialog.lang = spanish ? 'es' : 'ar';
      dialog.dir = spanish ? 'ltr' : 'rtl';
    });
  },
});
