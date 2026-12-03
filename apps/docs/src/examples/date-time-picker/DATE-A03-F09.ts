import {
  pickerExample,
  pressSegment,
  select,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F09',
  title: 'Deleting within segments',
  description:
    'Backspace empties a segment, then moves back; Ctrl+Backspace clears every segment.',
  expectedBehavior:
    'The first Backspace empties the segment and leaves its placeholder. A second Backspace on the empty segment moves to the previous one. With the shortcut enabled, Ctrl+Backspace empties all segments.',
  controls: [
    select('clearAllShortcut', 'clearAllShortcut', 'ctrl-backspace', [
      'ctrl-backspace',
      'none',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'clearAllShortcut',
      type: "'ctrl-backspace' | 'none'",
      description: 'Shortcut that empties every segment.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['clear-all-shortcut', 'ctrl-backspace'],
  ],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    inputMode: 'segments',
    format: 'MM/dd/yyyy',
    clearAllShortcut: v.clearAllShortcut,
    defaultValue: new Date('2025-03-14T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Backspace on day', () => {
      pressSegment(h.el, 'day', 'Backspace');
    });
    h.button('Ctrl+Backspace', () => {
      pressSegment(h.el, 'month', 'Backspace', { ctrlKey: true });
    });
  },
  describe: (h) => 'partial = ' + JSON.stringify(h.el.partialState),
});
