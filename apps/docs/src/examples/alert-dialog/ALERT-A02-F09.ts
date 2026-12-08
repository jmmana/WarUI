import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F09',
  title: 'Hero banner',
  description: 'An element with slot="hero" sits above the body.',
  expectedBehavior: 'A banner is shown above the text.',
  configure(dialog) {
    demoElement(dialog, 'div', 'Release 2.0', {
      slot: 'hero',
      style:
        'padding: 2rem; text-align: center; background: var(--war-color-surface-variant)',
    });
  },
});
