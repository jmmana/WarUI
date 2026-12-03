import {
  check,
  pickerExample,
  pressSegment,
  select,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F05',
  title: 'Segment navigation',
  description:
    'Arrow keys move between segments; a separator advances; Tab is one stop or walks the segments.',
  expectedBehavior:
    'Left and Right move between segments and stop at the edges. Typing the separator commits the typed digits and advances. With tabNavigatesSegments off, Tab leaves the field in one keystroke. focusSegment focuses the chosen segment.',
  controls: [
    check('tabNavigatesSegments', 'tabNavigatesSegments', false),
    check('separatorAdvances', 'separatorAdvances', true),
    select('segment', 'focusSegment', 'year', [
      'month',
      'day',
      'year',
      'hour',
      'minute',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'tabNavigatesSegments',
      type: 'boolean',
      description: 'Tab walks the segments.',
    },
    {
      kind: 'Property',
      name: 'separatorAdvances',
      type: 'boolean',
      description: 'A separator key advances.',
    },
    {
      kind: 'Method',
      name: 'focusSegment(kind)',
      type: '(SegmentKind) => boolean',
      description: 'Focus a segment.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['mode', 'datetime'],
  ],
  props: (v) => ({
    mode: 'datetime',
    valueType: 'date',
    inputMode: 'segments',
    format: 'MM/dd/yyyy HH:mm',
    tabNavigatesSegments: v.tabNavigatesSegments,
    separatorAdvances: v.separatorAdvances,
    defaultValue: new Date('2025-03-14T09:30:00Z'),
  }),
  setup(h, v) {
    h.button('focusSegment', () => {
      h.el.focusSegment(String(v.segment) as 'year');
    });
    h.button('ArrowRight on month', () => {
      pressSegment(h.el, 'month', 'ArrowRight');
    });
  },
  describe: (h) => 'active segment = ' + String(h.el.activeSegment),
});
