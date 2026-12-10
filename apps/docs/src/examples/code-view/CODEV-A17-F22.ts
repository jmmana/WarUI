import {
  codeViewExample,
  logEvents,
  samples,
} from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F22',
  title: 'diagnostics-change event',
  description:
    "`war-code-view-diagnostics-change` fires once per settled validation with `{diagnostics, counts, status, sources}`, so hosts can mirror the state elsewhere (for example a send button or a chat warning).  **Scenario:** AskYourData disables its 'Run query' button while the viewer reports errors.",
  expectedBehavior: 'One event per settled validation, with counts and status.',
  controls: [],
  code: samples.broken,
  attributes: [],
  configure(view, target) {
    logEvents(
      view,
      target,
      ['war-code-view-diagnostics-change'],
      (n, d) =>
        `diagnostics-change: ${(d as { diagnostics?: unknown[] }).diagnostics?.length ?? 0} markers`,
    );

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
