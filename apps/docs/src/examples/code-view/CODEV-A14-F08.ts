import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F08',
  title: 'Information not conveyed by colour alone',
  description:
    'Every coloured signal has a second cue. Severity has an icon and an underline style (wavy for error, dashed for warning, dotted for info); the diff uses + and - markers; highlighted lines get a gutter bar; known and unknown identifiers differ in underline style.',
  expectedBehavior: 'In greyscale every signal can still be identified.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
