import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F10',
  title: 'Transition lifecycle hooks',
  description: 'Before and after events surround each transition.',
  expected:
    'before-open, state-change, after-open (and the close pair) are logged in order.',
});
