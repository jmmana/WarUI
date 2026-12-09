import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F06',
  title: 'Body scroll lock',
  description: 'Stop the page from scrolling while the drawer is open.',
  expected: 'While open the page does not scroll; closing restores it.',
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
