import { rejectionExample } from '../../lib/calendar-rejection-demo.js';

export default rejectionExample({
  featureId: 'CALE-A15-F04',
  title: 'Rejection Feedback Messages',
  description: 'A refused change says which rule refused it and what is in the way.',
  expectedBehavior: 'The message is announced and shown as a toast or beside the event; messages and formatRejection replace its text.',
  api: [
    { kind: 'Option', name: 'rejectionFeedback', type: "{ mode?: 'toast' | 'tooltip' | 'none', duration? }", description: 'What is seen.' },
    { kind: 'Option', name: 'messages', type: 'Record<rule, string>', description: 'Texts with {who}, {from}, {to}, {minutes}.' },
    { kind: 'Option', name: 'formatRejection', type: '(reason) => string | null', description: 'null keeps the message.' },
  ],
  options: { rejectionFeedback: { mode: 'toast' } },
  controls: 'feedback',
});
