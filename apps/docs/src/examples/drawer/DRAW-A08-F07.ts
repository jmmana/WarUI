import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F07',
  title: 'Configurable initial focus',
  description: 'initial-focus names the element to focus.',
  expected: 'The Note field has focus after opening.',
  attributes: [['initial-focus', 'input']],
});
