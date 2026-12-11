import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F03',
  title: 'Keyword case',
  description:
    "`keywordCase` controls the case of keywords and built-in type names: `'upper'` (default, as in the owner's example), `'lower'` or `'preserve'`. It never changes identifiers, quoted identifiers, strings, comments or parameter names; built-in function names follow `identifierCase` unless documented otherwise.",
  expectedBehavior:
    'Only real keywords change case; a column named `date` stays as written.',
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['format-toggle', true],
    ['formatted', true],
  ],
});
