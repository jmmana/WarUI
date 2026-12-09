import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F12',
  title: 'Visible focus indicators',
  description: 'Close button and separator show a focus ring.',
  expected: 'Tab to them: a ring is visible.',
  attributes: [['resizable', true]],
});
