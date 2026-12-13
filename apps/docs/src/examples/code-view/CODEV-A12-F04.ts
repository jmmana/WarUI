import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A12-F04',
  title: 'No execution and no network',
  description:
    'Nothing in the code is executed, evaluated or fetched. URLs inside comments and strings are plain text by default (no link, no prefetch, no favicon lookup); the component makes no network request with default settings, which a test asserts.',
  expectedBehavior: 'URLs render as text; the network log shows zero requests.',
  controls: [],
  code: samples.hostile,
  attributes: [['line-numbers', true]],
});
