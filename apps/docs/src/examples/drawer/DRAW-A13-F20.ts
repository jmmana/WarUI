import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F20',
  title: 'Cross-adapter conformance suite and custom adapter kit',
  description:
    'A published conformance test kit verifies that any adapter matches the core contract: ARIA output, events, focus behaviour, guards and SSR output. The same kit lets the community build adapters for other frameworks (for example Qwik or Lit) with a documented binding API.',
  expected:
    'Running the suite shows a green result for official adapters. Injecting a bug fails the specific test, with a diff of expected vs actual ARIA or events.',
});
