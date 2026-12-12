import {
  codeViewExample,
  logEvents,
  samples,
} from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F13',
  title: 'Format toggle in the viewer',
  description:
    'The viewer exposes formatting as state: the `formatted` property and a header button switch between the original text and `formatSql(code, formatOptions)`. The button shows the current state, `war-code-view-format-change` fires with `{formatted, ok, reason}`, copy follows the visible text by default (CODEV-A15-F05), and diagnostics positions always refer to the visible text.',
  expectedBehavior:
    'The toggle swaps the text instantly; the event log shows each change; copy follows the visible text.',
  controls: [],
  code: samples.oneLine,
  attributes: [['format-toggle', true]],
  configure(view, target) {
    logEvents(
      view,
      target,
      ['war-code-view-format-change'],
      (n, d) =>
        `format-change: formatted=${(d as { formatted: boolean }).formatted} ok=${(d as { ok: boolean }).ok}`,
    );
  },
});
