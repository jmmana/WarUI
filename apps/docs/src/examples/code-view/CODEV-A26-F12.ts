import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A26-F12',
  title: 'API reference',
  description:
    'The API reference is generated from the Custom Elements Manifest for the element and from TypeDoc for the core functions, covering every property, method, event, slot, part, custom property and token category.  **Scenario:** A developer looks up the payload of `war-code-view-diagnostics-change`.',
  expectedBehavior:
    'Every public member is listed with type, default and description.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
