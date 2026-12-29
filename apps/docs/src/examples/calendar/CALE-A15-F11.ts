import { rejectionExample } from '../../lib/calendar-rejection-demo.js';

export default rejectionExample({
  featureId: 'CALE-A15-F11',
  title: 'Locked Events',
  description: 'Locked events cannot be moved, resized or deleted, and nothing can be moved into their time.',
  expectedBehavior: 'A move of a locked booking is refused with a message; it has no resize handles.',
  api: [
    { kind: 'Option', name: 'lockMode', type: '"full" | "position-only" | null', description: 'Honours extendedProps.locked.' },
    { kind: 'Method', name: 'isEventLocked(id)', type: 'boolean', description: 'Whether the lock holds it.' },
    { kind: 'Method', name: 'updateEvent(id, patch, { force })', type: 'EventApi | null', description: 'null for a locked event without force.' },
  ],
  options: { lockMode: 'full', rejectionFeedback: { mode: 'toast' } },
  controls: 'locked',
});
