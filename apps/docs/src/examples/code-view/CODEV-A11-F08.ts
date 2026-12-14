import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F08',
  title: 'Token-preservation guarantee',
  description:
    'The formatter only changes whitespace and, when asked, the letter case of keywords and identifiers. The sequence of non-whitespace tokens before and after formatting must be identical (compared case-insensitively only for tokens whose case an option changed).',
  expectedBehavior: "The panel always reports 'Tokens identical'.",
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['format-toggle', true],
    ['formatted', true],
  ],
});
