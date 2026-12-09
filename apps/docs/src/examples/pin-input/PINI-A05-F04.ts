import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F04',
  title: 'Screen-reader announcements',
  expectedBehavior: 'Progress is announced when verbosity is all.',
  controls: [choice('announce', 'Announce', 'all', ['off', 'errors', 'all'])],
  attributes: (v) => [['announce', String(v.announce)]],
});
