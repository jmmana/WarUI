import {
  codeViewExample,
  logEvents,
  samples,
} from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A15-F04',
  title: 'Copy button',
  description:
    'Reuses `war-copy-button` with its success and error states. It copies exactly the text being shown (original or formatted), never line numbers or decorations, and it works while the code is still streaming.',
  expectedBehavior: 'The clipboard text equals the source byte for byte.',
  controls: [],
  code: samples.oneLine,
  attributes: [],
  configure(view, target) {
    logEvents(
      view,
      target,
      ['war-code-view-copy'],
      (n, d) =>
        `copy event: ${(d as { source: string; text: string }).source}, ${(d as { text: string }).text.length} characters`,
    );
  },
});
