import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F12',
  title: 'Badge overflow',
  description: 'badge-max caps the visible count.',
  expectedBehavior: 'The badge shows 99+ while the exact count is announced.',
  label: 'Alerts',
  attributes: [
    ['badge', '1250'],
    ['badge-max', '99'],
  ],
});
