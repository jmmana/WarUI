import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A19-F09',
  title: 'Bundle budget and per-language chunks',
  description:
    "Separate gzip budgets are set for the element, the tokenizer engine and each language module, and enforced by the repository's size check in CI. Budgets are recorded when the first implementation lands and can only grow through a reviewed change.",
  expectedBehavior: 'Every entry point shows a size below its budget.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
