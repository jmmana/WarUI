import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F01',
  title: 'Default design tokens as CSS custom properties',
  description: 'Background, color and duration are tokens.',
  expected: 'Overriding them restyles the panel.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-background', '#1e1b4b');
    drawer.style.setProperty('--war-drawer-color', '#ffffff');
    log('--war-drawer-background: #1e1b4b --war-drawer-color: #ffffff');
  },
});
