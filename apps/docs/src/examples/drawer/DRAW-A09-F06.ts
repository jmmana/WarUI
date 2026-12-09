import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F06',
  title: 'Keyboard focus expansion and pinning',
  description: 'Focus expands the rail; Pin keeps it open.',
  expected: 'Tab into the rail to expand; press Pin to keep it expanded.',
  attributes: [
    ['mode', 'permanent'],
    ['size', '14rem'],
    ['collapsed', true],
    ['expand-on-hover', true],
  ],
  inside: [['Pin', (d) => (d.collapsed = !d.collapsed)]],
});
