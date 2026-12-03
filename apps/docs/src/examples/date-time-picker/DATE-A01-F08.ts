import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F08',
  title: 'Change vs commit events',
  description:
    'value-input fires for each parseable intermediate value; value-change only for committed values that differ.',
  expectedBehavior:
    'With commit-on=explicit, typing a valid date logs value-input but no value-change until Enter, blur or commit(). Escape reverts the edit without any value-change. With commit-on=input, every parseable value commits immediately.',
  controls: [
    select('commitOn', 'commit-on', 'explicit', ['explicit', 'input']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'commitOn',
      type: "'input' | 'explicit'",
      description: 'When parseable values commit.',
    },
    {
      kind: 'Event',
      name: 'war-value-input',
      type: 'CustomEvent',
      description: 'A parseable intermediate value.',
    },
    {
      kind: 'Method',
      name: 'commit()',
      type: '() => boolean',
      description: 'Commits the pending value.',
    },
  ],
  attributes: [
    ['commit-on', 'explicit'],
    ['default-value', '2024-03-15T10:30:00Z'],
  ],
  props: (v) => ({
    commitOn: v.commitOn,
    defaultValue: '2024-03-15T10:30:00Z',
  }),
  setup(h) {
    h.note(
      'Try',
      'type 2024-03-20 09:00, then press Enter (commit) or Escape (revert)',
    );
    h.button('commit()', () => void h.el.commit());
  },
});
