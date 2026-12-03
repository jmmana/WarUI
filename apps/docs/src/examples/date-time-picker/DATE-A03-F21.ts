import {
  check,
  pickerExample,
  pressSegment,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F21',
  title: 'Escape reverts uncommitted edits',
  description: 'Escape discards typed text that has not been committed.',
  expectedBehavior:
    'Type a change (with commit on Enter) and press Escape: the text returns to the committed value and war-reverted fires.',
  controls: [check('escapeReverts', 'escapeReverts', true)],
  api: [
    {
      kind: 'Property',
      name: 'escapeReverts',
      type: 'boolean',
      description: 'Escape reverts edits.',
    },
    {
      kind: 'Event',
      name: 'war-reverted',
      type: '{ value }',
      description: 'Edits were discarded.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['commit-triggers', 'enter'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    escapeReverts: v.escapeReverts,
    commitTriggers: ['enter'],
    defaultValue: new Date('2025-03-14T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Type 2025-04-01 (uncommitted)', () => {
      const input = h.el.shadowRoot?.querySelector('input');
      if (input) {
        input.value = '2025-04-01';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    h.button('Press Escape', () => {
      pressSegment(h.el, 'x', 'Escape');
    });
  },
});
