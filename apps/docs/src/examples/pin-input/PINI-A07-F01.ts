import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F01',
  title: 'Right-to-left mirroring',
  expectedBehavior: 'Layout and arrow keys mirror in RTL.',
  controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
  attributes: (v) => [
    ['dir', String(v.dir)],
    ['groups', '3-3'],
    ['value', '123'],
  ],
});
