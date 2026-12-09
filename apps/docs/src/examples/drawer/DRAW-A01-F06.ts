import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F06',
  title: 'Persistent (non-modal) mode',
  description:
    'A complementary panel that leaves the page interactive. A role on the element replaces the landmark.',
  expected:
    'No backdrop and no focus trap: the page buttons stay usable and focus does not move on open.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
  ],
  actions: [['Use the page', (_, log) => log('page button clicked')]],
});
