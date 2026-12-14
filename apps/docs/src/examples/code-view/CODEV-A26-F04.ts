import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A26-F04',
  title: 'One runnable example per feature',
  description:
    'Each feature ID has one runnable example in `apps/docs/src/examples/code-view/<ID>.ts`, with controls, a source tab, an API table and expected behaviour, styled like the WarGrid examples (real component, status and code).  **Scenario:** A developer opens CODEV-A10-F04 and changes the JOIN layout options live.',
  expectedBehavior:
    'Every built feature has a working example; planned ones are clearly marked.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
