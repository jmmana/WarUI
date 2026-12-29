import { conflictExample } from '../../lib/calendar-conflict-demo.js';

export default conflictExample({
  featureId: 'CALE-A15-F06',
  title: 'Weighted Capacity Consumption',
  description: 'An event can take several units of capacity.',
  expectedBehavior: 'The X-ray takes 2 units, so Room 2 with capacity 2 is over capacity while the Check-up also runs.',
  openCriteria: [
    { index: 2, reason: 'Negative or non-numeric loads count as 1; changes with them are not rejected yet.' },
    { index: 3, reason: 'Rejection reasons with the remaining capacity are not built yet.' },
  ],
  api: [
    { kind: 'Option', name: 'loadField', type: 'string', description: 'Property of extendedProps with the load; load by default.' },
    { kind: 'Option', name: 'resources[].capacity', type: 'number', description: 'Units the resource holds.' },
    { kind: 'Event', name: 'capacityexceeded', type: '{ resourceId, peak, capacity, start }', description: 'A resource holds more than its capacity.' },
  ],
  options: { conflictDetection: { enabled: true } },
  capacity: 2,
});
