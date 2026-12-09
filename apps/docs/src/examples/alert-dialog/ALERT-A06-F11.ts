import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoButton, demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A06-F11',
  title: 'Style encapsulation',
  description:
    'Styles are constructable stylesheets in a shadow root; page button styles do not reach in.',
  expectedBehavior: 'Only the outside button turns dashed.',
  configure(dialog, status, stage) {
    demoElement(stage, 'style', 'button { border-style: dashed }');
    demoButton(stage, 'Count adopted sheets', () => {
      status.value = `${dialog.shadowRoot?.adoptedStyleSheets.length} adopted`;
    });
  },
});
