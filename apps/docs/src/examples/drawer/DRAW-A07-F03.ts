import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F03',
  title: 'Easing presets and custom cubic-bezier',
  description: '--war-drawer-easing accepts any CSS easing.',
  expected: 'The panel overshoots slightly as it arrives.',
  setup: (drawer, log) => {
    drawer.style.setProperty(
      '--war-drawer-easing',
      'cubic-bezier(0.34, 1.4, 0.64, 1)',
    );
    drawer.style.setProperty('--war-drawer-duration', '500ms');
    log(
      '--war-drawer-easing: cubic-bezier(0.34, 1.4, 0.64, 1) --war-drawer-duration: 500ms',
    );
  },
});
