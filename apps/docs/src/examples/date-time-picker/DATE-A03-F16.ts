import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F16',
  title: 'Paste handling',
  description:
    'Pasted text is parsed as a whole, inserted key by key, or blocked.',
  expectedBehavior:
    'A valid paste fills every segment at once. An invalid paste leaves the field unchanged and fires war-paste-rejected. In insert mode the characters are typed into the active segment; disabled blocks pasting.',
  controls: [
    select('pasteMode', 'pasteMode', 'parse', ['parse', 'insert', 'disabled']),
    select('inputMode', 'inputMode', 'segments', ['segments', 'freeText']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'pasteMode',
      type: "'parse' | 'insert' | 'disabled'",
      description: 'Paste behaviour.',
    },
    {
      kind: 'Method',
      name: 'pasteText(text)',
      type: '(string) => boolean',
      description: 'Paste text programmatically.',
    },
    {
      kind: 'Event',
      name: 'war-paste-rejected',
      type: '{ text, reason }',
      description: 'A paste was refused.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['paste-mode', 'parse'],
  ],
  props: (v) => ({
    mode: 'datetime',
    valueType: 'date',
    inputMode: v.inputMode,
    format: 'MM/dd/yyyy HH:mm',
    pasteMode: v.pasteMode,
  }),
  setup(h, v) {
    for (const sample of ['2025-03-14 09:30', '03/14/2025 09:30', 'garbage'])
      h.button('Paste ' + sample, () => {
        h.el.pasteText(sample);
      });
  },
});
