import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F03',
  title: 'Locale numbers',
  expectedBehavior: 'The countdown and amount follow the locale.',
  controls: [choice('locale', 'Locale', 'de', ['en', 'de', 'es', 'ar-EG'])],
  attributes: (v) => [
    ['locale', String(v.locale)],
    ['amount', '1234.5'],
    ['expires-in', '90'],
  ],
});
