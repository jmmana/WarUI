import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F16',
  title: 'Bundle size budget',
  description:
    'Each entry point has a published, CI-enforced size budget in minified and compressed bytes. The docs show the current sizes so adopters can make informed choices.',
  expected:
    'The bars show actual size against budget for the selected combination. The total updates live, and over-budget items are flagged in red. Values come from the release build report.',
});
