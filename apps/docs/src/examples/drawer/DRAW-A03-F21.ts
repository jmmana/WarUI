import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F21',
  title: 'Viewport Change Resilience',
  description: 'A chosen size never exceeds the viewport.',
  expected:
    'Resize to the maximum with End, then narrow the window: the drawer still fits.',
  attributes: [
    ['resizable', true],
    ['viewport-gutter', '3rem'],
  ],
});
