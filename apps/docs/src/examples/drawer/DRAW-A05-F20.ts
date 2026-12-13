import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F20',
  title: 'Inert exclusions for persistent UI',
  description:
    'Lets authors keep specific page elements interactive and exposed while a modal drawer is open, for example a skip link, an accessibility toolbar or a cookie-consent banner. Excluded elements are also raised above the backdrop when needed.',
  expected:
    "With the exclusion on, the toolbar has no inert attribute and is clickable and reachable via a documented keyboard shortcut. With 'above' on, it renders above the backdrop. With the exclusion off, it is inert like the rest of the page.",
});
