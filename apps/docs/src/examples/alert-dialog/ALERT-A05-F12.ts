import { alertDialogExample } from '../../lib/alert-dialog-example.js';
import { demoElement } from '../../lib/alert-dialog-demo.js';

export default alertDialogExample({
  featureId: 'ALERT-A05-F12',
  title: 'External naming',
  description:
    'labelled-by and described-by name the dialog from elements outside its shadow root.',
  expectedBehavior: 'The dialog uses the text shown under the button.',
  attributes: [
    ['labelled-by', 'ad-name'],
    ['described-by', 'ad-text'],
  ],
  configure(_dialog, _status, stage) {
    demoElement(stage, 'p', 'Remove the workspace', { id: 'ad-name' });
    demoElement(stage, 'p', 'Members lose access at once.', { id: 'ad-text' });
  },
});
