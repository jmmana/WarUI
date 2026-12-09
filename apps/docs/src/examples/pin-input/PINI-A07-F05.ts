import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F05',
  title: 'Bidirectional text',
  expectedBehavior: 'The amount stays isolated inside RTL text.',
  controls: [],
  attributes: () => [
    ['dir', 'rtl'],
    ['label', 'رمز التحقق'],
    ['amount', '250'],
    ['currency', 'USD'],
  ],
});
