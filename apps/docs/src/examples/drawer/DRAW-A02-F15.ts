import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F15',
  title: 'Open reason reporting',
  description:
    'show(reason) labels why the drawer opened; an initially open one reports initial.',
  expected: 'The reason is logged on before-open, open-change and after-open.',
  actions: [['Open from shortcut', (d) => d.show('shortcut')]],
});
