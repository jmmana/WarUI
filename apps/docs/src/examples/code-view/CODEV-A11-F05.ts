import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F05',
  title: 'Comma position',
  description:
    "`commaPosition` places list commas at the end of the line (`'trailing'`, default, as in the owner's example) or at the start of the next line (`'leading'`). It applies to select lists, column lists, `SET` assignments, `GROUP BY`, `ORDER BY` and broken argument lists.",
  expectedBehavior:
    'Commas move between line ends and line starts; nothing else changes.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
