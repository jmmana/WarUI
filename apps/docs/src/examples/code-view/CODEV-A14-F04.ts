import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F04',
  title: 'Visible focus and tab order',
  description:
    'Focus rings come from theme tokens and are visible on every action, on the body and on toggles. The tab order is header actions, code body, footer actions, and nothing traps focus.',
  expectedBehavior:
    'The tab order matches the documented order and every stop shows a ring.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
