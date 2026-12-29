import { rejectionExample } from '../../lib/calendar-rejection-demo.js';

export default rejectionExample({
  featureId: 'CALE-A15-F13',
  title: 'Duration and Lead-Time Rules',
  description: 'Minimum and maximum duration, booking notice and horizon.',
  expectedBehavior: 'A resize past a limit stops at it and says so; a change too soon or too far ahead is refused.',
  api: [
    { kind: 'Option', name: 'eventMinDuration, eventMaxDuration', type: 'number | null', description: 'Minutes.' },
    { kind: 'Option', name: 'clampDuration', type: 'boolean', description: 'A resize stops at the limit.' },
    { kind: 'Option', name: 'minNotice, maxHorizon', type: 'number | null', description: 'Minutes from now.' },
    { kind: 'Option', name: 'resources[].rules', type: '{ minDuration?, ... }', description: 'Per resource.' },
  ],
  options: { eventMinDuration: 30, eventMaxDuration: 90, clampDuration: true, rejectionFeedback: { mode: 'toast' } },
  controls: 'limits',
});
