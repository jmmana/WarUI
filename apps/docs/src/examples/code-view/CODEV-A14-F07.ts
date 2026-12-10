import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F07',
  title: 'Reduced motion',
  description:
    '`motion` (`auto`, `full`, `reduced`, `none`) together with `prefers-reduced-motion` controls the collapse and expand transitions, copy feedback, the streaming caret and smooth scrolling for scroll-to-line.  **Scenario:** A user with vestibular sensitivity expands a long block and it appears without animation.',
  expectedBehavior:
    'With `reduced` or `none`, no transition or smooth scrolling runs.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
