import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F26',
  title: 'External value updates during active editing',
  description:
    'Choose what happens when the host sets a new value while the user has an uncommitted edit.',
  expectedBehavior:
    'Overwrite discards the edit and shows the host value; ignore keeps the edit and drops the host value; defer keeps the edit and applies the host value after commit or Escape. Every policy fires war-external-update-conflict with the pending text, the pending value and the incoming value, and none emits value-change.',
  controls: [
    select('policy', 'externalUpdatePolicy', 'defer', [
      'overwrite',
      'defer',
      'ignore',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'externalUpdatePolicy',
      type: "'overwrite' | 'defer' | 'ignore'",
      description: 'Policy for host updates during editing.',
    },
    {
      kind: 'Event',
      name: 'war-external-update-conflict',
      type: 'CustomEvent<{ pendingText, pendingValue, incoming, policy }>',
      description: 'A host update arrived during editing.',
    },
  ],
  attributes: [
    ['external-update-policy', 'defer'],
    ['commit-on', 'explicit'],
  ],
  props: (v) => ({
    value: new Date('2024-03-15T10:30:00Z'),
    commitOn: 'explicit',
    externalUpdatePolicy: v.policy,
  }),
  setup(h) {
    h.note(
      'Try',
      'type 2024-03-20 09:00 (do not press Enter), then use the button below',
    );
    h.button('Host sets 2030-01-01', () => {
      h.el.value = new Date('2030-01-01T00:00:00Z');
    });
  },
});
