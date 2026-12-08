import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F01',
  title: 'Basic temporary (modal) drawer',
  description:
    'A drawer above the page, with a backdrop, trapped focus and an ordered lifecycle.',
  expected:
    'Open it: the page is inert behind a backdrop. Escape, the backdrop or the close button dismiss it and focus returns.',
});
