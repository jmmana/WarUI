import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F05',
  title: 'Text alternative',
  expectedBehavior: 'The text matches the boxes without revealing the code.',
  controls: [],
  attributes: () => [
    ['text-alternative', 'visible'],
    ['value', '123'],
  ],
});
