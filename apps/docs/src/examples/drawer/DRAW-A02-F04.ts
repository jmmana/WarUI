import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F04',
  title: 'Imperative API returning promises',
  description:
    'show(), hide() and toggle() resolve with completed, cancelled and interrupted.',
  expected:
    'Each call logs its outcome once the transition ends; a repeated call reports completed: false.',
  actions: [
    ['await show()', async (d, log) => log(JSON.stringify(await d.show()))],
  ],
  inside: [
    ['await hide()', async (d, log) => log(JSON.stringify(await d.hide()))],
  ],
});
