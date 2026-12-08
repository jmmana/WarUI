import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A03-F06',
  title: 'Custom footer',
  description:
    'slot="footer-start" adds an auxiliary link; slot="footer" replaces the buttons.',
  expectedBehavior: 'A link sits at the start of the footer.',
  configure(dialog) {
    demoElement(dialog, 'a', 'Read the policy', {
      slot: 'footer-start',
      href: '#policy',
    });
  },
});
