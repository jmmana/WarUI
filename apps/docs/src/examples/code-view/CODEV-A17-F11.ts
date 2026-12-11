import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F11',
  title: 'SQL structural checks',
  description:
    'Cheap, documented structural checks for SQL: clause order (WHERE before GROUP BY, before HAVING, before ORDER BY), a SELECT list that references columns with no FROM, trailing commas before FROM or a closing parenthesis, empty `IN ()`, dangling operators (`WHERE a =`), CASE without END and unbalanced BEGIN/END. They work per statement using `splitStatements`.',
  expectedBehavior:
    "Each broken query shows one precise marker; the fixed version shows 'Syntax looks valid'.",
  controls: [],
  code: samples.broken,
  attributes: [],
  configure(view) {
    view.diagnostics = [
      {
        line: 1,
        column: 8,
        endLine: 1,
        endColumn: 10,
        severity: 'warning',
        message: 'Host note on this column',
        code: 'HOST001',
        source: 'demo',
      },
    ];
  },
});
