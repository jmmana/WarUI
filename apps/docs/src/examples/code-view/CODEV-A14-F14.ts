import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F14',
  title: 'Automated accessibility tests',
  description:
    "Every demo runs axe checks, keyboard-path tests and accessibility-tree snapshots in light, dark and forced-colors modes in CI.  **Scenario:** A change that removes the body's `tabindex` fails CI before review.",
  expectedBehavior: 'Zero axe violations for every demo.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
