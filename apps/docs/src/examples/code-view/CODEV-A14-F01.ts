import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F01',
  title: 'Region semantics and accessible name',
  description:
    "The viewer exposes a labelled region. Its name is the `label`, else the `filename`, else '<Language> code' ('SQL code').",
  expectedBehavior: 'The accessibility tree shows the expected names.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
