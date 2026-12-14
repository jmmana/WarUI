import {
  codeViewExample,
  logEvents,
  samples,
} from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F21',
  title: 'Streaming-aware validation',
  description:
    'While `streaming` is set, the incomplete last statement is never flagged and the host validator is not called. Built-in checks may run on completed statements only if `validateWhileStreaming` is set.',
  expectedBehavior:
    'No marker appears during the stream unless the toggle is on (then only on finished statements); validation runs once at the end.',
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
