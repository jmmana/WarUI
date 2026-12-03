import { check, pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F19',
  title: 'Commit trigger configuration',
  description:
    'Choose when typed text becomes the value: on blur, on Enter, or as soon as it is complete.',
  expectedBehavior:
    'The log shows war-input-change on every keystroke and war-value-change only at the configured trigger points.',
  controls: [
    check('blur', 'commit on blur', true),
    check('enter', 'commit on enter', true),
    check('complete', 'commit when complete', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'commitTriggers',
      type: "('blur' | 'enter' | 'complete')[]",
      description: 'Trigger points.',
    },
    {
      kind: 'Event',
      name: 'war-input-change',
      type: '{ text }',
      description: 'Every keystroke.',
    },
    {
      kind: 'Method',
      name: 'commit()',
      type: '() => boolean',
      description: 'Commit now.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['commit-triggers', 'blur,enter'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    commitTriggers: (['blur', 'enter', 'complete'] as const).filter(
      (t) => v[t] === true,
    ),
  }),
  setup(h, v) {
    h.button('Type 2025-03-14', () => {
      const input = h.el.shadowRoot?.querySelector('input');
      if (input) {
        input.value = '2025-03-14';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    h.button('Call commit()', () => {
      h.el.commit();
    });
  },
});
