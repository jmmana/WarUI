import { conflictExample } from '../../lib/calendar-conflict-demo.js';

export default conflictExample({
  featureId: 'CALE-A15-F05',
  title: 'Resource Capacity Limits',
  description: 'A resource can hold several events at once up to its capacity.',
  expectedBehavior: 'With capacity 3 the overlap of Room 2 is allowed; with capacity 1 it is flagged and capacityexceeded fires. No event is deleted.',
  openCriteria: [
    { index: 2, reason: 'A resource without capacity does not yet follow a per-resource eventOverlap value.' },
  ],
  api: [
    { kind: 'Option', name: 'resources[].capacity', type: 'number', description: 'Load the resource takes at one moment.' },
    { kind: 'Method', name: 'getResourceLoad(id, start, end)', type: 'Promise<WarCalendarResourceLoad>', description: 'Peak load against the capacity.' },
    { kind: 'Event', name: 'capacityexceeded', type: '{ resourceId, peak, capacity, start }', description: 'A resource holds more than its capacity.' },
  ],
  options: { conflictDetection: { enabled: true } },
  capacity: 3,
});
