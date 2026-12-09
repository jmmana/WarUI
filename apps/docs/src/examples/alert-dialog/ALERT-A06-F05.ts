import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F05',
  title: 'Localised labels',
  description:
    'Default labels follow lang or locale (en, es, fr, de, pt, ar); messages overrides them.',
  expectedBehavior: 'Each button opens in another language.',
  configure(dialog, _status, stage) {
    for (const locale of ['en', 'es', 'fr', 'de'])
      demoButton(stage, locale, () => {
        dialog.locale = locale;
        void dialog.show();
      });
  },
});
