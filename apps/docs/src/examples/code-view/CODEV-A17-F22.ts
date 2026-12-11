import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F22',
  title: 'diagnostics-change event',
  description:
    "`war-code-view-diagnostics-change` fires once per settled validation with `{diagnostics, counts, status, sources}`, so hosts can mirror the state elsewhere (for example a send button or a chat warning).  **Scenario:** AskYourData disables its 'Run query' button while the viewer reports errors.",
  expectedBehavior: 'One event per settled validation, with counts and status.',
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
