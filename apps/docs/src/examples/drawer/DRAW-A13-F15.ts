import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F15',
  title: 'SSR-safe rendering and hydration',
  description:
    'Drawers render deterministic markup on the server with no window or document access. A drawer with defaultOpen or a URL-derived open state produces visible, styled markup that hydrates without mismatch. Scroll lock and the focus trap are activated only after hydration.',
  expected:
    'With defaultOpen on, the server HTML contains the open panel. During delayed hydration the panel is visible but has no focus trap. After hydration the trap activates with no console mismatch warnings.',
});
