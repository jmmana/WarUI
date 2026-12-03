import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F02',
  title: 'Placeholder and format hint',
  description:
    'Shows a placeholder and an optional persistent format hint that is linked to the input.',
  expectedBehavior:
    'The auto placeholder is the format pattern; custom text overrides it. Toggling the hint shows or hides the helper line, which is referenced by aria-describedby on the input. The placeholder disappears once a value is present.',
  controls: [
    select('placeholder', 'placeholder', 'auto', ['auto', 'custom', 'none']),
    check('showFormatHint', 'showFormatHint', true),
    select('hintPosition', 'hintPosition', 'below', ['below', 'inline-suffix']),
    select('format', 'format', 'MM/dd/yyyy', [
      'MM/dd/yyyy',
      'dd.MM.yyyy',
      'yyyy年M月d日',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'placeholder',
      type: "'auto' | string",
      description: 'auto derives it from the format.',
    },
    {
      kind: 'Property',
      name: 'formatHint',
      type: 'string',
      description: 'Custom hint text.',
    },
    {
      kind: 'Property',
      name: 'showFormatHint',
      type: 'boolean',
      description: 'Show the hint line.',
    },
    {
      kind: 'Property',
      name: 'hintPosition',
      type: "'below' | 'inline-suffix'",
      description: 'Where the hint sits.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['placeholder', 'auto'],
    ['show-format-hint', true],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    format: String(v.format),
    placeholder:
      v.placeholder === 'auto'
        ? 'auto'
        : v.placeholder === 'custom'
          ? 'Pick a day'
          : '',
    showFormatHint: v.showFormatHint,
    hintPosition: v.hintPosition,
  }),
});
