import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F07',
  title: 'Scrollbar width compensation',
  description: 'Replace the hidden scrollbar with padding so nothing jumps.',
  expected:
    'With a classic scrollbar the log shows padding equal to its width. Overlay scrollbars need none.',
  attributes: [['scroll-lock', true]],
  setup: (drawer, log) => {
    const report = () => {
      const { overflow, paddingRight } = document.documentElement.style;
      log(
        `page overflow: ${overflow || 'auto'}, padding: ${paddingRight || '0'}`,
      );
    };
    drawer.addEventListener('war-after-open', report);
    drawer.addEventListener('war-after-close', () => setTimeout(report));
  },
});
