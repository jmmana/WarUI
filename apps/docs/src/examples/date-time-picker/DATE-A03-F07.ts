import {
  pickerExample,
  pressSegment,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F07',
  title: 'Per-segment keyboard increment',
  description:
    'ArrowUp and ArrowDown change the active segment; the overflow behaviour is configurable.',
  expectedBehavior:
    'In wrap mode minute 59 becomes 00 without changing the hour. In roll mode it carries into the hour and day. In clamp mode it stops at 59. Page keys use pageStep.',
  controls: [
    select('segmentWrap', 'segmentWrap', 'wrap', ['wrap', 'clamp', 'roll']),
    text('minutePage', 'pageStep for minutes', '10'),
  ],
  api: [
    {
      kind: 'Property',
      name: 'segmentWrap',
      type: "'wrap' | 'clamp' | 'roll'",
      description: 'Overflow behaviour.',
    },
    {
      kind: 'Property',
      name: 'pageStep',
      type: 'Partial<Record<SegmentKind, number>>',
      description: 'PageUp/PageDown step per kind.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['segment-wrap', 'wrap'],
  ],
  props: (v) => ({
    mode: 'datetime',
    valueType: 'date',
    inputMode: 'segments',
    format: 'yyyy-MM-dd HH:mm',
    segmentWrap: v.segmentWrap,
    pageStep: { minute: Number(v.minutePage) },
    defaultValue: new Date('2025-01-31T23:50:00Z'),
  }),
  setup(h, v) {
    h.button('ArrowUp on minute', () => {
      pressSegment(h.el, 'minute', 'ArrowUp');
    });
    h.button('PageUp on minute', () => {
      pressSegment(h.el, 'minute', 'PageUp');
    });
    h.button('ArrowDown on minute', () => {
      pressSegment(h.el, 'minute', 'ArrowDown');
    });
  },
});
