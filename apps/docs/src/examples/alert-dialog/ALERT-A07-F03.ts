import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A07-F03',
  title: 'Slots',
  description:
    'title, description, icon and footer slots compose rich content.',
  expectedBehavior: 'The title and description are markup.',
  configure(dialog) {
    demoElement(dialog, 'span', 'Delete production', { slot: 'title' });
    demoElement(dialog, 'strong', 'Everything is removed.', {
      slot: 'description',
    });
  },
});
