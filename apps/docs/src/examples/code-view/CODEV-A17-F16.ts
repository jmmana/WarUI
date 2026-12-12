import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A17-F16',
  title: 'validate pure API',
  description:
    "`validate(text, {language, dialect})` in `@warlockcode/warui-core/code-view` returns `{valid, status, diagnostics, checked: 'syntax'}`. It needs no DOM, runs in Node and workers, and returns the same results the element shows.",
  expectedBehavior:
    'The JSON result matches the markers shown by a viewer with the same text.',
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
