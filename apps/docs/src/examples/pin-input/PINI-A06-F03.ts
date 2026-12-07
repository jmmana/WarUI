import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A06-F03',
  title: 'High-contrast theme',
  expectedBehavior: 'Borders and focus become stronger.',
  controls: [],
  attributes: () => [
    ['theme', 'high-contrast'],
    ['value', '123456'],
  ],
});
