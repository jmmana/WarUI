import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F20',
  title: 'Runtime placement and mode changes while open',
  description: 'Change placement or mode without closing.',
  expected: 'The open drawer moves edge or changes mode and stays visible.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['size', '12rem'],
  ],
  inside: [
    ['Move left', (d) => (d.placement = 'left')],
    ['Move right', (d) => (d.placement = 'right')],
    ['Move bottom', (d) => (d.placement = 'bottom')],
    ['Make temporary', (d) => (d.mode = 'temporary')],
    ['Make persistent', (d) => (d.mode = 'persistent')],
  ],
});
