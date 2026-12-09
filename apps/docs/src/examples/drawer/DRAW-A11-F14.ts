import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F14',
  title: 'Unstyled (headless) mode',
  description: 'unstyled removes the built-in look.',
  expected: 'No background, shadow or padding; behaviour is unchanged.',
  attributes: [['unstyled', true]],
});
