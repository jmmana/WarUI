import { conflictExample } from '../../lib/calendar-conflict-demo.js';

export default conflictExample({
  featureId: 'CALE-A15-F01',
  title: 'Per-Resource Overlap Detection',
  description: 'Overlapping events are detected per resource, or across all events.',
  expectedBehavior: 'Only the two bookings of Room 2 that overlap are reported; the global scope adds the cross-room pairs; turning detection off clears the report.',
  api: [
    { kind: 'Option', name: 'conflictDetection', type: "{ enabled, scope?: 'resource' | 'global' }", description: 'Turns detection on.' },
    { kind: 'Method', name: 'checkConflicts()', type: 'Promise<WarCalendarDetectedConflict[]>', description: 'Both event ids, the resource and the overlap range.' },
    { kind: 'Event', name: 'conflictsdetected', type: '{ conflicts }', description: 'After the first draw and after each change that alters the result.' },
  ],
  options: { conflictDetection: { enabled: true } },
});
