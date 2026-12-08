import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F07',
  title: 'Locale plurals',
  description:
    'Item counts and the session countdown use Intl plural and number rules.',
  expectedBehavior: 'One and many items read correctly.',
  attributes: [['lang', 'es']],
  configure(dialog, _status, stage) {
    dialog.items = ['uno.txt'];
    demoButton(stage, 'Many items', () => {
      dialog.items = Array.from({ length: 1200 }, (_, i) => `${i}.txt`);
      void dialog.show();
    });
  },
});
