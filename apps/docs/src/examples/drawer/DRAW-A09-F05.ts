import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F05',
  title: 'Mini variant hover expansion',
  description: 'The rail widens under the pointer.',
  expected: 'Hover to expand; leave to collapse.',
  attributes: [
    ['mode', 'permanent'],
    ['size', '14rem'],
    ['collapsed', true],
    ['expand-on-hover', true],
  ],
});
