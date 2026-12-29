import { slotExample } from '../../lib/calendar-slot-demo.js';

export default slotExample({
  featureId: 'CALE-A15-F20',
  title: 'Next Available Slot Suggestions on Rejection',
  description: 'A refused move offers the nearest valid times; pressing one applies it after checking it again.',
  expectedBehavior: 'Moving X-ray into the check-up shows up to three buttons; pressing one moves it there.',
  api: [
    { kind: 'Option', name: 'suggestions', type: '{ enabled, count?, strategy? } | null', description: 'same-resource, any-resource or nearest-time.' },
    { kind: 'Event', name: 'suggestionAccepted', type: '{ event, suggestion }', description: 'A suggested time was taken up.' },
  ],
  options: { suggestions: { enabled: true, count: 3 } },
  controls: 'suggestions',
});
