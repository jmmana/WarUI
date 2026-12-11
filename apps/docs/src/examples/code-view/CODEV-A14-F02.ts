import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F02',
  title: 'Clean screen-reader reading order',
  description:
    'The code is read as continuous text. Token spans carry no roles or labels; line numbers, gutter icons, inlay hints and decorations are `aria-hidden`.',
  expectedBehavior:
    'The tree contains the code text once, without numbers or decoration text.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
