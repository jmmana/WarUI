import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F09',
  title: 'Currency and units',
  expectedBehavior: 'The confirmed amount is localised.',
  controls: [choice('currency', 'Currency', 'EUR', ['EUR', 'USD', 'JPY'])],
  attributes: (v) => [
    ['amount', '49.9'],
    ['currency', String(v.currency)],
    ['locale', 'es'],
  ],
});
