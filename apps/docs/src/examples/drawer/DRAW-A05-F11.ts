import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F11',
  title: 'Custom container target (contained drawer)',
  description: 'Open inside a container instead of the page.',
  expected:
    'The drawer and its backdrop cover only the demo area; the rest of the page stays usable.',
  attributes: [['contained', true]],
});
