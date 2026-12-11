import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F09',
  title: 'No layout thrash: batched measure and mutate',
  description:
    'The drawer measures geometry once before motion begins and caches it, then performs only writes during animation and drag. It never interleaves reads and writes within a frame, which prevents forced synchronous layouts.',
  expected:
    'In overlay mode, dragging the resize handle produces 0 forced layouts by the drawer. In push mode, the documented strategy applies: the content offset is committed on drag end, or animated with transform, and the counter stays at 0 during the drag.',
});
