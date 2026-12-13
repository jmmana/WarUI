import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F22',
  title: 'Server-rendered initial mode without layout shift',
  description:
    'The drawer can render its first paint from CSS media and container rules, plus an optional initialMode hint. Server-rendered and hydrated pages then show the correct mode with no visible jump or cumulative layout shift.',
  expected:
    "With 'css', the pre-hydration frame already shows the temporary layout with the drawer hidden. After hydration nothing moves, and the layout-shift counter reads 0. With 'clientOnly', a visible jump is demonstrated for comparison.",
});
