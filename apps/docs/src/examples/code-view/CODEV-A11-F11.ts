import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F11',
  title: 'Idempotence',
  description:
    'Formatting is idempotent: formatting already formatted text with the same options returns exactly the same text. This is tested on every corpus input, on generated inputs and on the output of every option combination.',
  expectedBehavior: 'The second pass reports zero changes.',
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['format-toggle', true],
    ['formatted', true],
  ],
});
