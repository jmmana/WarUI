import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F14',
  title: 'Multiple independent drawers',
  description: 'Two drawers that work on their own.',
  expected: 'Open either side; each keeps its own state.',
  attributes: [
    ['mode', 'persistent'],
    ['contained', true],
    ['size', '12rem'],
  ],
  actions: [
    [
      'Toggle left drawer',
      (drawer) => {
        let other =
          drawer.parentElement!.querySelector<typeof drawer>('war-drawer.left');
        if (!other) {
          other = drawer.ownerDocument.createElement('war-drawer');
          Object.assign(other, {
            className: 'left',
            mode: 'persistent',
            contained: true,
            placement: 'left',
            size: '12rem',
            heading: 'Left',
          });
          drawer.parentElement!.append(other);
        }
        return other.updateComplete.then(() => other.toggle());
      },
    ],
  ],
});
