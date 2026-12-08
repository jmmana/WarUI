import { alertDialogExample } from '../../lib/alert-dialog-example.js';

export default alertDialogExample({
  featureId: 'ALERT-A02-F11',
  title: 'Technical details',
  description: 'error-code and details render a collapsed section.',
  expectedBehavior: 'Expand Technical details.',
  attributes: [
    ['intent', 'danger'],
    ['error-code', 'ERR_QUOTA_429'],
    ['details', 'POST /projects returned 429'],
  ],
});
