import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F05',
  title: 'Tooltips with message, code and source',
  description:
    "Hovering an underline or gutter icon, or focusing a problem from the list, shows the message, the `code` (for example `SQL001`) and the `source` (for example 'built-in', 'server' or 'sqlguardllm') in `war-tooltip`. Content is rendered as text.",
  expectedBehavior:
    'The tooltip shows message, code and source; HTML in a message is shown literally.',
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
