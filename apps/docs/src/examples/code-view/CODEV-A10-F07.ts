import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F07',
  title: 'Subqueries and derived tables',
  description:
    'Subqueries and derived tables are formatted as nested queries: the opening parenthesis stays at the end of the line that introduces it, the inner query is indented one level deeper than that line and follows all expanded rules, and the closing parenthesis (followed by the alias, if any) starts a line aligned with the line that opened it.  **Scenario:** A query that filters customers with `WHERE c.id IN (SELECT ...)` shows the inner query as an indented block that reads like a query of its own.',
  expectedBehavior:
    'Each nested query is indented one more level; closing parentheses line up with their opening line.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
