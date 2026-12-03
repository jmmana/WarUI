import {
  pickerExample,
  select,
  typeSegments,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F04',
  title: 'Segment-based masked editing',
  description:
    'In segments mode the field is split into editable segments with fixed separators.',
  expectedBehavior:
    'Typing digits fills the active segment and separators are inserted automatically. Non-digit keys are ignored in numeric segments and separators cannot be deleted. Each segment is a spinbutton with its own value, range and name.',
  controls: [
    select('inputMode', 'inputMode', 'segments', ['segments', 'freeText']),
    select('format', 'format', 'MM/dd/yyyy HH:mm', [
      'MM/dd/yyyy HH:mm',
      'dd.MM.yyyy',
      'yyyy-MM-dd HH:mm:ss',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'inputMode',
      type: "'segments' | 'freeText'",
      description: 'Entry style.',
    },
    {
      kind: 'Property',
      name: 'activeSegment',
      type: 'string',
      description: 'Kind of the focused segment.',
    },
    {
      kind: 'Event',
      name: 'war-segment-change',
      type: '{ segment, partial }',
      description: 'A segment changed.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['format', 'MM/dd/yyyy HH:mm'],
  ],
  props: (v) => ({
    mode: String(v.format).includes('HH') ? 'datetime' : 'date',
    valueType: 'date',
    inputMode: v.inputMode,
    format: String(v.format),
  }),
  setup(h, v) {
    h.button('Type 031420250930', () => {
      typeSegments(h.el, '031420250930');
    });
    h.button('Type letters (ignored)', () => {
      typeSegments(h.el, 'abc');
    });
  },
  describe: (h) => 'active segment = ' + String(h.el.activeSegment),
});
