import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A12-F13',
  title: 'Privacy: no telemetry and no storage',
  description:
    'The viewer sends no telemetry, sets no cookies and writes nothing to `localStorage`, `sessionStorage` or IndexedDB by default. Remembering user preferences (such as wrap) is possible only through a host hook.',
  expectedBehavior:
    "Without the hook, storage stays empty; with it, only the host's storage is used.",
  controls: [],
  code: samples.hostile,
  attributes: [['line-numbers', true]],
});
