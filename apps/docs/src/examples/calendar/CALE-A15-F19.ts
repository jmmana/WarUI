import { slotExample } from '../../lib/calendar-slot-demo.js';

export default slotExample({
  featureId: 'CALE-A15-F19',
  title: 'Slot Availability Query API',
  description: 'The free slots of a duration, checked against every rule.',
  expectedBehavior: 'Run query lists the free slots and outlines them; pressing one focuses it on the calendar.',
  api: [
    { kind: 'Method', name: 'getAvailableSlots({ duration, step, resourceIds, range, eventId, limit })', type: 'Promise<{ start, end, resourceId }[]>', description: 'At most 100 slots unless limit says otherwise.' },
    { kind: 'Method', name: 'showSlots(slots, focused?)', type: 'Promise<void>', description: 'Outlines the slots and focuses one.' },
  ],
  options: { bufferAfter: 15 },
  controls: 'query',
});
