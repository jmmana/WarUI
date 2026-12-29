import { dependencyExample } from '../../lib/calendar-dependency-demo.js';

export default dependencyExample({
  featureId: 'CALE-A15-F16',
  title: 'Live Invalid-Zone Shading During Drag',
  description: 'While an event is dragged, the slots where the drop would be refused are shaded, and the ghost and the pointer say why.',
  expectedBehavior: 'Dragging Drywall shades the blocked slots; over one of them the ghost gets a cross and the reason follows the pointer.',
  openCriteria: [{ index: 1, note: 'Not measured with 50 resources: the views have no resource columns. The shading is done in slices of 8 ms per frame.' }],
  api: [
    { kind: 'Option', name: 'dragFeedback', type: '{ shadeInvalid?, cursor? } | null', description: 'What a drag shows before the drop.' },
    { kind: 'Event', name: 'dragValidity', type: '{ event, start, end, validity, reasons }', description: 'The target changed, by pointer or keyboard.' },
  ],
  options: {
    dragFeedback: { shadeInvalid: true, cursor: true },
    dependencies: [{ from: 'wire', to: 'wall', lag: 30 }],
    showDependencies: true,
    blackouts: [{ start: new Date(2025, 2, 12, 16), end: new Date(2025, 2, 12, 17), label: 'Inspection' }],
    eventOverlap: false,
    rejectionFeedback: { mode: 'toast' },
  },
  controls: 'feedback',
});
