import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A12-F11',
  title: 'Hostile input test suite',
  description:
    'A corpus of at least 200 hostile inputs runs in CI in Chromium, Firefox and WebKit under a strict CSP and Trusted Types: HTML and script in strings and comments, broken surrogates, 1 MB single lines, deep nesting, catastrophic-backtracking patterns, bidi attacks, homoglyphs, ANSI sequences and malformed plugin output.  **Scenario:** A contributor adds a new language; CI runs the hostile corpus against it and fails because one input made the tokenizer hang.',
  expectedBehavior: 'Counts and pass status per category and browser.',
  controls: [],
  code: samples.hostile,
  attributes: [['line-numbers', true]],
});
