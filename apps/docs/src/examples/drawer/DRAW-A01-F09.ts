import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F09',
  title: 'Content behavior: push',
  description: 'content-behavior="push" on a persistent drawer.',
  expected:
    'The page slides aside by the drawer width and keeps its own width.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['size', '12rem'],
    ['content-behavior', 'push'],
  ],
});
