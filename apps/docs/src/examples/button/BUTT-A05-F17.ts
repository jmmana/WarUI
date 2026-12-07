import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F17',
  title: 'Popover confirmation',
  description: 'confirm-mode popover asks before running the action.',
  expectedBehavior: 'Focus lands on Cancel and Escape closes the dialog.',
  label: 'Delete',
  attributes: [
    ['confirm-mode', 'popover'],
    ['confirm-message', 'Delete this file?'],
  ],
  setup(element, log) {
    Object.assign(element, {
      onActivate: () => log('onActivate'),
      onActivateVetoed: () => log('onActivateVetoed'),
    });
  },
});
