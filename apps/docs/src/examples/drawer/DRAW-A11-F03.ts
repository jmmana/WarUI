import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F03',
  title: 'Automatic theme from system color-scheme preference',
  description: 'light-dark() follows the system.',
  expected: 'The panel matches the operating system preference.',
  setup: (drawer, log) => {
    drawer.style.setProperty('color-scheme', 'light dark');
    drawer.style.setProperty(
      '--war-drawer-background',
      'light-dark(#ffffff, #111827)',
    );
    drawer.style.setProperty(
      '--war-drawer-color',
      'light-dark(#111827, #f9fafb)',
    );
    log(
      'color-scheme: light dark --war-drawer-background: light-dark(#ffffff, #111827) --war-drawer-color: light-dark(#111827, #f9fafb)',
    );
  },
});
