import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F07',
  title: 'Layout offset CSS variables',
  description: 'publish-offsets writes the drawer width to the parent.',
  expected: 'The variable on the parent is logged after open and close.',
  attributes: [
    ['publish-offsets', true],
    ['mode', 'persistent'],
    ['contained', true],
    ['size', '12rem'],
  ],
  setup: (drawer, log) => {
    for (const type of ['war-after-open', 'war-after-close'])
      drawer.addEventListener(type, () => {
        void drawer.updateComplete.then(() =>
          log(
            `--war-drawer-offset-right: ${drawer.parentElement?.style.getPropertyValue('--war-drawer-offset-right')}`,
          ),
        );
      });
  },
});
