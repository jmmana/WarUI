import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A04-F02',
  title: 'No pasting',
  description: 'prevent-paste blocks paste and drop in the phrase field.',
  expectedBehavior: 'Pasting does nothing.',
  attributes: [
    ['confirm-text', 'acme/api'],
    ['prevent-paste', true],
  ],
});
