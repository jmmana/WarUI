import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F06',
  title: 'Scrollable body',
  description:
    'Long content scrolls between a fixed header and footer; dividers draws separators.',
  expectedBehavior: 'Scroll the body; the buttons stay.',
  attributes: [['dividers', true]],
  configure(dialog) {
    for (let line = 1; line <= 40; line++)
      demoElement(dialog, 'p', `Clause ${line}: the data is removed.`);
  },
});
