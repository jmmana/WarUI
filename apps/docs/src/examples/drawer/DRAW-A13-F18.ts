import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F18',
  title: 'Micro-frontend coexistence',
  description:
    'Multiple WarDrawer copies, possibly of different versions or from different frameworks, can run on one page without fighting over the scroll lock, z-index or Escape handling. They share a coordination registry through a versioned global namespace. Each app can also opt out and use an isolated scope.',
  expected:
    'In shared mode, drawers stack globally, Escape closes the latest one, and the scroll lock is released only when all drawers are closed. In isolated mode, each app manages its own drawers and a warning describes the risks.',
});
