import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F18',
  title: 'SSR-safe theming with no flash',
  description:
    'Theme, density and token values resolve entirely from CSS and HTML attributes, so server-rendered drawers appear in the correct theme on first paint without flashing. A tiny optional inline snippet restores a persisted user choice before hydration.',
  expected:
    'With the snippet, the first paint is dark. Without it, the docs show the flash. With JavaScript disabled, auto mode still follows the system scheme.',
});
