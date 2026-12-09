import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F05',
  title: 'Pointer-origin guard for backdrop dismissal',
  description: 'Only a press that starts on the backdrop dismisses.',
  expected:
    'Select text inside and release over the backdrop: the drawer stays open.',
});
