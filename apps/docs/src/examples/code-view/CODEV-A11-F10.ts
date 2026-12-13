import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F10',
  title: 'String literals and quoted identifiers untouched',
  description:
    "The content of string literals (`'...'`, `N'...'`, `E'...'`, `q'[...]'`, `$$...$$` unless procedural formatting is on) and of quoted identifiers (`[...]`, `\"...\"`, backtick-quoted) is byte-identical after formatting, including line breaks, tabs and trailing spaces inside them.  **Scenario:** A filter on `'Calle 5  Norte'` with two spaces still finds the same rows after the query is formatted.",
  expectedBehavior:
    'Every literal is identical; only the code around it moves.',
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['format-toggle', true],
    ['formatted', true],
  ],
});
