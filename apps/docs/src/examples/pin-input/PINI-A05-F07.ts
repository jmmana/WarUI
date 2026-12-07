import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F07',
  title: 'Pointer-free alternatives',
  expectedBehavior: 'Paste and Clear work from the keyboard.',
  controls: [],
  attributes: () => [
    ['keyboard-alternatives', true],
    ['value', '1234'],
  ],
});
