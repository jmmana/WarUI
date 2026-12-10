import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F17',
  title: 'Pluggable validator property',
  description:
    "`validator(text, {language, dialect, signal, builtin})` lets the host add deeper validation: a real parser, a server EXPLAIN or dry run, schema checks or firewall verdicts. It may be sync or async; results are merged with the built-in diagnostics (or replace them with `validatorMode: 'replace'`), each keeps its `source`, and stale results are dropped through the AbortSignal.",
  expectedBehavior:
    'Host diagnostics appear with their source; editing during a slow validation cancels it and only the latest result shows.',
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
