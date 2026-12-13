import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A05-F17',
  title: 'Toasts and live regions above drawers',
  description:
    'Toast notifications and ARIA live regions stay visible above any drawer and are never made inert. Users therefore see and hear status messages triggered from inside a modal drawer.',
  expected:
    'The toast renders above the drawer and its backdrop, and stays clickable (for example, an Undo action) without closing the drawer. Screen readers announce it. The toast container never receives inert or aria-hidden.',
});
