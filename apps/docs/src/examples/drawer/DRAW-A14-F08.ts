import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F08',
  title: 'Testing Library harness',
  description:
    'The package @warui/drawer/testing provides a harness built on Testing Library queries. It includes getDrawer, findDrawer, openDrawer, closeDrawer(reason) and drawer state getters, all of which query by role and accessible name first. Unit tests stay short and accessibility-oriented.',
  expected:
    'Running the tests shows pass or fail per step, and the preview performs the actions as they run. Injecting the bug makes the escape test fail with a readable message.',
});
