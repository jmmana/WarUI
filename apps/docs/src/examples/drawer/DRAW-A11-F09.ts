import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F09',
  title: 'Backdrop tokens: color, opacity and blur',
  description: 'Tokens style the backdrop.',
  expected: 'The page behind is tinted and blurred.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-backdrop', 'rgb(30 27 75 / 55%)');
    drawer.style.setProperty('--war-drawer-backdrop-blur', '6px');
    log(
      '--war-drawer-backdrop: rgb(30 27 75 / 55%) --war-drawer-backdrop-blur: 6px',
    );
  },
});
