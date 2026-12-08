import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F01',
  title: 'Uncontrolled state with default-open',
  description: 'default-open sets only the first state.',
  expected:
    'The drawer is open on first paint; later user changes are reported by war-open-change.',
  attributes: [
    ['default-open', true],
    ['mode', 'persistent'],
    ['contained', true],
  ],
});
