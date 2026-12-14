import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F03',
  title: 'Keyboard focus and scrolling',
  description:
    'When the code overflows horizontally or vertically, the scroll container gets `tabindex=0` and scrolls with the arrow keys, Page Up/Down and Home/End. When nothing overflows, it is not a tab stop.',
  expectedBehavior:
    'The body is focusable only when it overflows and scrolls with the keys.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
