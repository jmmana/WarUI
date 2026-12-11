import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F02',
  title: 'Indentation size and tabs',
  description:
    "`indent` sets one indentation level: a number of spaces (default 4, as in the owner's example) or `'tab'`. Every rule that says 'one level' uses this unit; continuation alignment never mixes tabs and spaces.",
  expectedBehavior: 'Only the leading whitespace changes.',
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['format-toggle', true],
    ['formatted', true],
  ],
});
