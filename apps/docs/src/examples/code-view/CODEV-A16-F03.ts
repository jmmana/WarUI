import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A16-F03',
  title: 'Highlighted lines and ranges',
  description:
    '`highlightLines` accepts a string such as `3,5-7` or an array of numbers and ranges. Highlighted lines get a background from tokens plus a gutter bar, so the highlight is not colour-only.',
  expectedBehavior:
    'The named lines are highlighted with a gutter bar; invalid parts of the input are ignored with a dev warning.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['line-numbers', true],
    ['highlight-lines', '2,4-6'],
  ],
});
