import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F10',
  title: 'Router integration: open state synced to URL',
  description: 'hash mirrors the open state.',
  expected: 'Opening adds #filters to the URL; closing removes it.',
  attributes: [['hash', 'filters']],
  setup: (drawer, log) => {
    drawer.addEventListener('war-after-open', () =>
      log(`url: ${location.hash}`),
    );
    drawer.addEventListener('war-after-close', () =>
      log(`url: "${location.hash}"`),
    );
  },
});
