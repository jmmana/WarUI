import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F06',
  title: 'Forced colours',
  description:
    'In forced-colors mode tokens fall back to system colours, diagnostics keep their underline style and icon shapes, highlighted lines use the `Mark` system colour with a border, and focus stays visible.  **Scenario:** A Windows user with a contrast theme still sees errors as wavy underlines with icons.',
  expectedBehavior: 'Every signal remains perceivable with system colours.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
