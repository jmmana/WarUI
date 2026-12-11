import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F12',
  title: 'Source view synced with controls',
  description:
    'A source tab shows ready-to-copy code that reflects the current playground configuration. Props left at their defaults are omitted. Tabs cover React, Vue, Angular and the Web Component, so readers copy exactly what they see working.',
  expected:
    "The snippet updates on every control change. Only non-default props appear unless 'show defaults' is on. Copy places the exact visible text on the clipboard and confirms with a toast.",
});
