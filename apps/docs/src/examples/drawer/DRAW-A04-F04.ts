import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F04',
  title: 'Distance threshold for committing open or close',
  description: 'swipe-threshold is the share that must be dragged.',
  expected: 'Release before 70% and it returns; after 70% it closes.',
  attributes: [
    ['swipe-to-close', true],
    ['swipe-threshold', '0.7'],
    ['velocity-threshold', '99'],
  ],
});
