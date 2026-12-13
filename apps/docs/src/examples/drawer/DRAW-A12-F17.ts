import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F17',
  title: 'SSR-safe rendering',
  description:
    'WarDrawer can be imported and rendered on a server with no window or document access at module load or render time. It produces deterministic markup and IDs that match on the client.',
  expected:
    'The server HTML contains the trigger with correct ARIA attributes. When defaultOpen=true, the server HTML also contains the panel markup, either inline or as a placeholder depending on ssrPortal. No browser globals are accessed during server render.',
});
