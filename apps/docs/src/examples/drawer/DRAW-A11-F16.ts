import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F16',
  title: 'Zero-runtime CSS with cascade layers',
  description:
    'All WarDrawer CSS is static and wrapped in named @layer blocks (tokens, base, theme, components). App styles therefore override library styles without specificity battles or !important, and no CSS-in-JS runtime is needed.',
  expected:
    'With the layered build, the single-class override wins. With the unlayered build, the override needs matching specificity, and the docs explain the difference.',
});
