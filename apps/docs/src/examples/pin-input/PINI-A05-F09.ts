import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F09',
  title: 'High contrast and forced colours',
  expectedBehavior: 'Borders, focus and states stay visible without colour.',
  controls: [choice('state', 'State', 'error', ['idle', 'error', 'success'])],
  attributes: (v) => [
    ['state', String(v.state)],
    ['value', '123456'],
  ],
});
