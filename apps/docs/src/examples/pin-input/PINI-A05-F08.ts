import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F08',
  title: 'Tooltip',
  expectedBehavior: 'The tooltip shows on focus and hover; Escape closes it.',
  controls: [],
  attributes: () => [['tooltip', 'Check your phone']],
});
