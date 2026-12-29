import { rejectionExample } from '../../lib/calendar-rejection-demo.js';

export default rejectionExample({
  featureId: 'CALE-A15-F10',
  title: 'Blackout Periods',
  description: 'Blocked ranges refuse changes and name the reason.',
  expectedBehavior: 'Moving a booking into the maintenance window is refused with Blocked: Maintenance.',
  api: [
    { kind: 'Option', name: 'blackouts', type: '{ start, end, label?, resourceIds?, recurrence? }[]', description: 'Blocked ranges.' },
  ],
  options: { blackouts: [{ start: new Date(2025, 2, 12, 10), end: new Date(2025, 2, 12, 11), label: 'Maintenance' }], rejectionFeedback: { mode: 'toast' } },
  controls: 'blackouts',
});
