import {
  codeViewExample,
  logEvents,
  samples,
} from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A15-F05',
  title: 'Copy raw or formatted',
  description:
    "`copyMode` is `view` (default: copy what is shown), `raw` (always the original) or `formatted` (always formatted SQL). When the formatter applies, the copy button becomes a `war-split-button` with 'Copy original' and 'Copy formatted'.",
  expectedBehavior: 'The clipboard matches the chosen mode.',
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['format-toggle', true],
    ['copy-source', 'raw'],
  ],
  configure(view, target) {
    logEvents(
      view,
      target,
      ['war-code-view-copy'],
      (n, d) => `copy event: source ${(d as { source: string }).source}`,
    );
  },
});
