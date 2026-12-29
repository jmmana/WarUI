import { rejectionExample } from '../../lib/calendar-rejection-demo.js';

export default rejectionExample({
  featureId: 'CALE-A15-F22',
  title: 'Declarative Custom Constraint Functions',
  description: 'Named rules that run beside the built-in ones and carry their own message.',
  expectedBehavior: 'A third booking of a room in a day is refused with the message of the rule; turning the rule off allows it.',
  api: [
    { kind: 'Option', name: 'constraints', type: 'WarCalendarConstraint[]', description: 'id, validate(context) and message.' },
    { kind: 'Method', name: 'addConstraint(rule)', type: 'void', description: 'Adds a rule, or replaces the one with its id.' },
    { kind: 'Method', name: 'removeConstraint(id)', type: 'void', description: 'Removes a rule.' },
  ],
  options: { rejectionFeedback: { mode: 'toast' } },
  controls: 'constraints',
});
