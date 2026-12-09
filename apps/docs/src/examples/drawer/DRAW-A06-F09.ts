import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F09',
  title: 'Skeleton placeholders',
  description: 'Show skeleton shapes until data arrives.',
  expected: 'Skeletons are replaced by the content after 1.5 seconds.',
  setup: (drawer, log) => {
    const box = drawer.ownerDocument.createElement('div');
    drawer.append(box);
    drawer.addEventListener('war-after-open', () => {
      box.replaceChildren(
        ...[0, 1, 2].map(() =>
          drawer.ownerDocument.createElement('war-skeleton'),
        ),
      );
      setTimeout(() => {
        box.textContent = 'Loaded content';
        log('loaded');
      }, 1500);
    });
  },
});
