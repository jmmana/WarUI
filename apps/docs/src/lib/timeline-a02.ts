import {
  check,
  choice,
  releases,
  scaled,
  timeline,
  watch,
} from './timeline-example.js';

export const f01 = timeline({
  id: 'TIMEL-A02-F01',
  title: 'Vertical timeline',
  expected: 'Events run top to bottom; reverse puts the newest first.',
  controls: [check('reverse', 'Reverse', false)],
  from: (v) => ({ reverse: v.reverse }),
});

export const f02 = timeline({
  id: 'TIMEL-A02-F02',
  title: 'Horizontal timeline',
  expected: 'Events run along a horizontal rail with scrolling.',
  props: { orientation: 'horizontal' },
  controls: [check('reverse', 'Reverse', false)],
  from: (v) => ({ reverse: v.reverse }),
});

export const f03 = timeline({
  id: 'TIMEL-A02-F03',
  title: 'Alternating sides',
  expected: 'Cards go to the start, the end or alternate.',
  controls: [
    choice('align', 'Align', 'alternate', ['start', 'end', 'alternate']),
  ],
  from: (v) => ({ align: v.align }),
});

export const f04 = timeline({
  id: 'TIMEL-A02-F04',
  title: 'Proportional and even spacing',
  expected: 'Proportional spacing makes gaps match elapsed time.',
  props: { orientation: 'horizontal', dayWidth: 5 },
  controls: [
    choice('spacing', 'Spacing', 'proportional', ['even', 'proportional']),
  ],
  from: (v) => ({ spacing: v.spacing }),
});

export const f05 = timeline({
  id: 'TIMEL-A02-F05',
  title: 'Time axis with ticks and labels',
  expected: 'Ticks adapt to the zoom and use your formatter.',
  props: scaled,
  controls: [
    check('axis', 'Axis', true),
    choice('zoom', 'Zoom', '1', ['0.3', '1', '4']),
    check('custom', 'Custom labels', false),
  ],
  from: (v) => ({
    axis: v.axis,
    zoom: Number(v.zoom),
    tickFormat: v.custom
      ? (t: number) => `W${Math.ceil(new Date(t).getUTCDate() / 7)}`
      : undefined,
  }),
});

export const f06 = timeline({
  id: 'TIMEL-A02-F06',
  title: 'Marker shapes and connectors',
  expected: 'Marker shape and connector line change.',
  controls: [
    choice('marker', 'Marker', 'ring', ['dot', 'square', 'diamond', 'ring']),
    choice('connector', 'Connector', 'dashed', ['solid', 'dashed', 'none']),
  ],
  from: (v) => ({ marker: v.marker, connector: v.connector }),
});

export const f07 = timeline({
  id: 'TIMEL-A02-F07',
  title: 'Cards, compact and minimal styles',
  expected: 'Compact drops details; minimal drops the card.',
  controls: [
    choice('variant', 'Variant', 'compact', ['cards', 'compact', 'minimal']),
  ],
  from: (v) => ({ variant: v.variant }),
});

export const f08 = timeline({
  id: 'TIMEL-A02-F08',
  title: 'Responsive behaviour',
  expected: 'Under the breakpoint the opposite column moves above the card.',
  controls: [choice('width', 'Width', '320px', ['320px', '640px'])],
  props: { breakpoint: 420 },
  setup({ element, values }) {
    element.style.inlineSize = String(values.width);
  },
});

export const f09 = timeline({
  id: 'TIMEL-A02-F09',
  title: 'Date headings and sticky groups',
  expected: 'Headings stay at the top while their events scroll.',
  props: { height: 260 },
  controls: [choice('by', 'Headings', 'month', ['month', 'year'])],
  from: (v) => ({ groupHeadings: v.by }),
});

export const f10 = timeline({
  id: 'TIMEL-A02-F10',
  title: 'Now line and relative markers',
  expected: 'A line marks now; relative text says how far each event is.',
  controls: [
    check('now', 'Now line', true),
    check('relative', 'Relative dates', true),
    check('scale', 'Time scale', false),
  ],
  from: (v) => ({
    showNow: v.now,
    relative: v.relative,
    ...(v.scale ? scaled : {}),
  }),
});

export const f11 = timeline({
  id: 'TIMEL-A02-F11',
  title: 'Collapsing and expanding content',
  expected: 'Click a card to show or hide its details.',
  props: { collapsible: true },
  controls: [check('collapsible', 'Collapsible', true)],
  from: (v) => ({ collapsible: v.collapsible }),
  setup: (c) =>
    void watch(c, 'Selected', () => `selected ${c.element.value || 'none'}`),
});

export const f12 = timeline({
  id: 'TIMEL-A02-F12',
  title: 'Opposite and leading content',
  expected: 'Your function fills the column across from each card.',
  controls: [check('custom', 'Custom opposite content', true)],
  from: (v) => ({
    renderOpposite: v.custom ? (e: { group?: string }) => e.group : undefined,
    events: releases,
  }),
});
