import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F09',
  title: 'Inert and aria-hidden background',
  description: 'The page behind a modal drawer is inert.',
  expected: 'While open, Tab and clicks cannot reach the page buttons.',
});
