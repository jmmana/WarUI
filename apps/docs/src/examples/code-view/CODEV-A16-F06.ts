import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A16-F06',
  title: 'Soft wrap',
  description:
    '`wrap` wraps long lines inside the block. Wrapped rows indent under their line, line numbers appear only on the first visual row, and a header toggle switches wrapping, emitting `war-code-view-wrap-change`.',
  expectedBehavior:
    'Lines wrap with a hanging indent; numbers stay on first rows; copy is unchanged.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['wrap', true],
    ['line-numbers', true],
  ],
});
