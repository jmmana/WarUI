import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A16-F01',
  title: 'Line numbers',
  description:
    '`lineNumbers` adds a gutter with line numbers. Numbers are not selectable, never copied and hidden from screen readers, and the gutter width adapts to the largest number so the code never shifts while it grows.',
  expectedBehavior:
    'Numbers appear aligned with every line; copy and selection never include them.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['line-numbers', true],
    ['highlight-lines', '2,4-6'],
  ],
});
