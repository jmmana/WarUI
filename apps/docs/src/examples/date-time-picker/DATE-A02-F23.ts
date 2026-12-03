import {
  check,
  pickerExample,
  select,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F23',
  title: 'Mode-aware typed input',
  description:
    'Typed text is parsed with the mode format; invalid text is flagged and does not change the value.',
  expectedBehavior:
    'Valid text commits on blur or Enter. Invalid text shows aria-invalid and logs war-invalid with a reason. allowTyping off makes the input read-only so only the panel changes the value. Segment masking is not implemented; the format is the only guide.',
  controls: [
    select('mode', 'mode', 'month', ['date', 'month', 'quarter', 'week']),
    check('strictFormat', 'strictFormat', false),
    check('allowTyping', 'allowTyping', true),
  ],
  api: [
    {
      kind: 'Property',
      name: 'allowTyping',
      type: 'boolean',
      description: 'Allow typing into the input.',
    },
    {
      kind: 'Property',
      name: 'strictFormat',
      type: 'boolean',
      description: 'Reject text outside the pattern.',
    },
    {
      kind: 'Event',
      name: 'war-invalid',
      type: '{ text, reason }',
      description: 'Text cannot become a value.',
    },
  ],
  attributes: [
    ['mode', 'month'],
    ['allow-typing', true],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    strictFormat: v.strictFormat,
    allowTyping: v.allowTyping,
  }),
  setup(h, v) {
    h.button('Type a valid value', () => {
      const f = h.el.getEffectiveFormat();
      typeInto(
        h.el,
        f.includes('Q')
          ? '2024-Q2'
          : f.includes('W')
            ? '2024-W20'
            : f === 'yyyy-MM'
              ? '2024-06'
              : '2024-06-15',
      );
    });
    h.button('Type nonsense', () => {
      typeInto(h.el, '99/99');
    });
  },
});
