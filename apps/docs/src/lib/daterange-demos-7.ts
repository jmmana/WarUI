import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(
        `${name} ${JSON.stringify((e as CustomEvent).detail.output ?? (e as CustomEvent).detail)}`,
      );
    });
};
const picked = { start: '2024-03-10', end: '2024-03-20' };

export const rangeDemos7: Record<string, Feature> = {
  // ---- A01 selection model ------------------------------------------------
  'DATE-A01-F07': {
    title: 'Re-selection rules after a complete range',
    behaviour:
      'With 10-20 March chosen, click the 22nd. restart begins a new range, nearest-edge moves the closer end, outside-extends moves the end for clicks after the range.',
    props: range({ defaultRangeValue: picked, reselectMode: 'nearest-edge' }),
    setup: (h) => {
      for (const mode of ['restart', 'nearest-edge', 'outside-extends'])
        h.button(`reselectMode = ${mode}`, () => {
          h.el.reselectMode = mode as 'restart';
          h.el.rangeValue = picked;
        });
    },
  },
  'DATE-A01-F10': {
    title: 'Active edge auto-advance policy',
    behaviour:
      'Edit the end date repeatedly: with stay the same edge keeps being edited, with toggle it switches after every click. closeOnComplete closes a popup once both ends exist.',
    props: range({
      defaultRangeValue: picked,
      activeEdgeAdvance: 'stay',
      closeOnComplete: true,
    }),
    setup: (h) => {
      for (const policy of ['toggle', 'stay', 'start-then-end'])
        h.button(`activeEdgeAdvance = ${policy}`, () => {
          h.el.activeEdgeAdvance = policy as 'stay';
        });
    },
  },
  'DATE-A01-F18': {
    title: 'Open-ended range: end only',
    behaviour:
      'Choose the end edge, then click a day: the range is committed with only an end ("up to and including"). allowOpenRange keeps it valid.',
    props: range({ allowOpenStart: true, allowOpenRange: true }),
    setup: (h) => {
      h.button('Edit end first', () => h.el.setActiveEdge('end'));
    },
  },
  'DATE-A01-F19': {
    title: 'Incomplete-range policy on close',
    behaviour:
      'Pick only a start and close the popup. keep leaves it partial, revert restores the previous full range, single-day completes it as a one-day range.',
    props: range({
      display: 'popup',
      defaultRangeValue: picked,
      incompleteOnClose: 'single-day',
    }),
    setup: (h) => {
      for (const policy of ['keep', 'revert', 'single-day'])
        h.button(`incompleteOnClose = ${policy}`, () => {
          h.el.incompleteOnClose = policy as 'keep';
        });
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A01-F12': {
    title: 'Shift-extend keyboard selection',
    behaviour:
      'Focus the 10th and hold Shift while pressing arrows: the range grows from the anchor. Releasing Shift moves focus only.',
    props: range({ shiftExtend: true }),
  },
  'DATE-A01-F14': {
    title: 'Dragging an existing range edge',
    behaviour:
      'Press the end cell of 10-14 March and drag: only the end moves; dragging past the start swaps the edges.',
    props: range({
      defaultRangeValue: { start: '2024-03-10', end: '2024-03-14' },
      edgeDrag: true,
    }),
  },
  'DATE-A01-F15': {
    title: 'Touch drag with press-and-hold activation',
    behaviour:
      'With touch emulation, a quick tap selects a day; holding for touchDragDelay ms starts a drag selection.',
    props: range({ dragSelect: true, touchDragDelay: 300 }),
  },
  'DATE-A01-F16': {
    title: 'Auto-navigation across months while selecting',
    behaviour:
      'Click a start day, then hold the pointer over the next-month arrow: the month advances every autoNavigateDelay ms.',
    props: range({ dragSelect: true, autoNavigateDelay: 400 }),
  },
  'DATE-A01-F23': {
    title: 'Screen reader range announcements',
    behaviour:
      'Each committed step is written to a polite live region; the log mirrors it.',
    props: range({ rangeAnnouncements: true }),
    setup: (h) => log(h, 'announce'),
  },
  'DATE-A01-F24': {
    title: 'Selection state machine inspector',
    behaviour:
      'The state line shows getSelectionState(): idle, start-pending, dragging, edge-dragging or complete.',
    props: range({ edgeDrag: true, dragSelect: true }),
    setup: (h) => {
      const show = () => h.log(JSON.stringify(h.el.getSelectionState()));
      h.el.addEventListener('war-range-change', show);
      h.button('Show state', show);
    },
  },
  // ---- A02 value model ----------------------------------------------------
  'DATE-A02-F02': {
    title: 'Tuple value shape [start, end]',
    behaviour:
      'With valueShape = tuple the change event carries output as [start, end] instead of { start, end }.',
    props: range({ valueShape: 'tuple' }),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A02-F07': {
    title: 'Controlled/uncontrolled mode switch detection',
    behaviour:
      'Set rangeValue from the buttons after mounting an uncontrolled picker: a development warning is logged once to the console.',
    props: range({ defaultRangeValue: picked }),
    setup: (h) => {
      h.button('Switch to controlled', () => {
        h.el.rangeValue = undefined;
      });
    },
  },
  'DATE-A02-F09': {
    title: 'Separate commit event',
    behaviour:
      'range-change fires after the first click too; range-commit only fires once both ends are chosen.',
    props: range(),
    setup: (h) => log(h, 'range-change', 'range-commit'),
  },
  'DATE-A02-F11': {
    title: 'Value equality and duplicate suppression',
    behaviour:
      'Re-applying the same range emits no second event: choose 10-14 March twice and only one change is logged.',
    props: range(),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A02-F13': {
    title: 'Inclusive versus exclusive end semantics',
    behaviour:
      'With endBoundary = exclusive, 10-14 March reports end 2024-03-15 (half-open interval).',
    props: range({ endBoundary: 'exclusive' }),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A02-F15': {
    title: 'Date adapter interface (native Date)',
    behaviour:
      'With rangeAdapter = date the output holds native Date objects instead of strings.',
    props: range({ rangeAdapter: 'date' }),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A02-F16': {
    title: 'ISO string adapter',
    behaviour: 'With rangeAdapter = iso values travel as ISO 8601 strings.',
    props: range({ rangeAdapter: 'iso' }),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A02-F23': {
    title: 'Custom value transform (parseRangeValue / formatRangeValue)',
    behaviour:
      'The output is a compact string like 20240310-20240314 produced by formatRangeValue; setRangeOutput reads it back.',
    props: range({
      formatRangeValue: (r: { start: string | null; end: string | null }) =>
        `${(r.start ?? '').replaceAll('-', '')}-${(r.end ?? '').replaceAll('-', '')}`,
    }),
    setup: (h) => log(h, 'range-change'),
  },
  'DATE-A02-F25': {
    title: 'Event ordering and batching guarantees',
    behaviour:
      'One user action emits range-change then range-commit, never the reverse, and nothing is emitted on mount.',
    props: range(),
    setup: (h) => log(h, 'range-change', 'range-commit'),
  },
};
