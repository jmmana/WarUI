import { conflictExample } from '../../lib/calendar-conflict-demo.js';

export default conflictExample({
  featureId: 'CALE-A15-F03',
  title: 'Visual Conflict Indicators',
  description: 'Conflicting events get a class, data-conflict, a ! sign and a text with the ids and times of the other events.',
  expectedBehavior: 'Only the events in a conflict carry the ! sign; hovering or focusing one shows the events it clashes with.',
  api: [
    { kind: 'Option', name: 'conflictIndicator', type: "{ enabled?, style?: 'stripe' | 'badge' | 'outline', tooltip? }", description: 'How the events are marked.' },
    { kind: 'Option', name: 'conflictTooltip', type: '(others) => string', description: 'Replaces the English text of the mark, also to translate it.' },
    { kind: 'Option', name: 'eventClassNames', type: '(event) => string | string[]', description: 'Extra classes per event.' },
  ],
  options: { conflictDetection: { enabled: true }, conflictIndicator: { style: 'stripe' } },
  marks: true,
});
