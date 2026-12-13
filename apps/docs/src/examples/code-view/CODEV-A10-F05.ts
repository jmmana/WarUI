import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F05',
  title: 'WHERE and HAVING conditions',
  description:
    '`WHERE` and `HAVING` put their condition on the next line, indented one level; each top-level `AND` or `OR` starts a new line at that indentation, with the operator first. Parenthesized groups that do not fit on one line open on the current line and indent their contents one more level, with the closing parenthesis aligned under the line that opened it.',
  expectedBehavior:
    'One condition per line; groups indented; `BETWEEN ... AND ...` never split.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
