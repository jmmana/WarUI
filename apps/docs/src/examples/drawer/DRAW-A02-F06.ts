import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F06',
  title: 'Lifecycle state and state-change',
  description:
    'state goes through closed, opening, open and closing, mirrored on data-state.',
  expected: 'The log lists each state-change with previous and current.',
});
