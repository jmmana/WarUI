import { conflictExample } from '../../lib/calendar-conflict-demo.js';

export default conflictExample({
  featureId: 'CALE-A15-F03',
  title: 'Visual Conflict Indicators',
  description: 'Conflicting events get a class, data-conflict and a sign that names the other events.',
  expectedBehavior: 'Only the events in a conflict carry the ! sign; its name and tooltip list the others.',
  api: [
    { kind: 'Option', name: 'conflictIndicator', type: "{ enabled?, style?: 'stripe' | 'badge' | 'outline' }", description: 'How the events are marked.' },
    { kind: 'Option', name: 'conflictTooltip', type: '(others) => string', description: 'Text of the sign.' },
    { kind: 'Option', name: 'eventClassNames', type: '(event) => string | string[]', description: 'Extra classes per event.' },
  ],
  options: { conflictDetection: { enabled: true }, conflictIndicator: { style: 'outline' } },
});
