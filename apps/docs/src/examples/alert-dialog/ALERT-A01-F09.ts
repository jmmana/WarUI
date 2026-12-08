import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A01-F09',
  title: 'Backdrop style',
  description:
    'backdrop-variant is dim, blur, solid or none; backdrop-opacity sets the strength.',
  expectedBehavior: 'The page behind is blurred.',
  attributes: [
    ['backdrop-variant', 'blur'],
    ['backdrop-opacity', '0.7'],
  ],
});
