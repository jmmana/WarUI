import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F07',
  title: 'Permanent (docked) mode',
  description: 'A navigation landmark that takes part in the layout.',
  expected:
    'The drawer is always visible beside the content; toggle() does nothing and emits no event.',
  attributes: [
    ['mode', 'permanent'],
    ['placement', 'left'],
  ],
  actions: [
    ['Call toggle()', async (d, log) => log(JSON.stringify(await d.toggle()))],
  ],
});
