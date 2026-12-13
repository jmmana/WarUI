import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F21',
  title: 'No-telemetry verification and offline docs',
  description:
    "WarDrawer and its docs example make no network calls for analytics, tracking or AI. The docs page includes a live network monitor that proves this while readers use the example, and the docs can be installed for full offline use. This makes the library's privacy promise checkable by anyone.",
  expected:
    'The request counter stays at 0 during all interactions. In simulated offline mode every example, harness and export still works.',
});
