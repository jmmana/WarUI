import { slotExample } from '../../lib/calendar-slot-demo.js';

export default slotExample({
  featureId: 'CALE-A15-F17',
  title: 'Free/Busy Visualization',
  description: 'A strip per person with busy, tentative, free and unavailable time; with busy-only no title reaches the page.',
  expectedBehavior: 'Four people show patterned blocks and a legend; busy-only hides every title.',
  api: [
    { kind: 'Option', name: 'freeBusy', type: '{ enabled, privacy?: "full" | "busy-only" } | null', description: 'Strips instead of the events.' },
    { kind: 'Option', name: 'freeBusyData', type: '{ resourceId, start, end, state }[] | null', description: 'Precomputed blocks.' },
  ],
  options: { freeBusy: { enabled: true, privacy: 'busy-only' } },
  controls: 'freebusy',
});
