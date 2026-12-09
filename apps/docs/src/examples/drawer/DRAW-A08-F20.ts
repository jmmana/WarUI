import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F20',
  title: 'Reflow, zoom and text-spacing resilience',
  description: 'Long words wrap and the body scrolls at any zoom.',
  expected: 'Zoom to 400% or add text spacing: nothing is cut off.',
  attributes: [
    ['heading', 'Averyveryveryveryveryveryveryveryverylongheadingword'],
    ['viewport-gutter', '2rem'],
  ],
  setup: (drawer, log) => {
    drawer.style.setProperty('letter-spacing', '0.12em');
    drawer.style.setProperty('line-height', '1.5');
    log('letter-spacing: 0.12em line-height: 1.5');
  },
});
