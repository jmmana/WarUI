import {
  blurInput,
  pickerExample,
  text,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F12',
  title: 'Multiple accepted parse formats',
  description:
    'Typed text is matched against the display format and then each parse format in order.',
  expectedBehavior:
    'The readout shows which pattern matched (parsedWith). Text in none of the patterns fails, or falls back to ISO unless strictFormat is on.',
  controls: [
    text(
      'parseFormats',
      'parseFormats (comma separated)',
      'dd/MM/yyyy,yyyyMMdd,MMM d yyyy',
    ),
  ],
  api: [
    {
      kind: 'Property',
      name: 'format',
      type: 'string',
      description: 'Display pattern.',
    },
    {
      kind: 'Property',
      name: 'parseFormats',
      type: 'string[]',
      description: 'Extra patterns tried in order.',
    },
    {
      kind: 'Property',
      name: 'parsedWith',
      type: 'string | undefined',
      description: 'Pattern that matched.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['format', 'd MMM yyyy'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    locale: 'en-US',
    format: 'd MMM yyyy',
    parseFormats: String(v.parseFormats)
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s !== ''),
  }),
  setup(h, v) {
    for (const sample of [
      '14/03/2025',
      '20250314',
      'Mar 14 2025',
      '14 Mar 2025',
    ])
      h.button('Type ' + sample, () => {
        typeInto(h.el, sample);
        blurInput(h.el);
      });
  },
  describe: (h) => 'parsedWith = ' + String(h.el.parsedWith),
});
