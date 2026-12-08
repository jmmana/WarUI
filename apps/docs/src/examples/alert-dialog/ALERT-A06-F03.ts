import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F03',
  title: 'Shadow parts',
  description:
    'Style dialog, title, footer, confirm and other parts with ::part().',
  expectedBehavior: 'The title is upper case.',
  configure(dialog, _status, stage) {
    dialog.className = 'ad-parts';
    demoElement(
      stage,
      'style',
      '.ad-parts::part(title) { text-transform: uppercase } .ad-parts::part(confirm) { border-radius: 999px }',
    );
  },
});
