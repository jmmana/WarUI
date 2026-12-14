import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A15-F07',
  title: 'Selection behaviour',
  description:
    'Native text selection works across lines. Line numbers, markers, hints and line widgets use `user-select: none` and never enter the selection.',
  expectedBehavior: 'Pasted text contains only code.',
  controls: [],
  code: samples.oneLine,
  attributes: [['format-toggle', true]],
});
