import type { Feature } from './datetime-feature.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  display: 'popup',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});

export const rangeDemos16: Record<string, Feature> = {
  'DATE-A13-F09': {
    title: 'Shift+Arrow range extension',
    behaviour:
      'Focus the end day of the committed range and press Shift+Arrow to move that endpoint; crossing the other endpoint swaps them.',
    props: range({
      open: true,
      shiftExtend: true,
      shiftExtendMode: 'active-endpoint',
      defaultRangeValue: { start: '2024-03-03', end: '2024-03-10' },
    }),
  },
  'DATE-A13-F14': {
    title: 'Segment navigation in date inputs',
    behaviour:
      'Start and end inputs are split into locale-ordered segments; ArrowLeft and ArrowRight move between them.',
    props: range({ inputMode: 'segments', locale: 'en-GB' }),
  },
  'DATE-A13-F15': {
    title: 'Segment increment and decrement',
    behaviour:
      'ArrowUp and ArrowDown step the focused segment, wrapping within its range; PageUp and PageDown step by more.',
    props: range({ inputMode: 'segments', segmentWrap: 'wrap' }),
  },
  'DATE-A13-F16': {
    title: 'Digit typing with auto-advance and Backspace clearing',
    behaviour:
      'Typing digits fills the segment and moves on once unambiguous; Backspace clears it and steps back when empty.',
    props: range({ inputMode: 'segments', autoAdvance: true }),
  },
  'DATE-A13-F17': {
    title: 'Tab order and popup focus containment',
    behaviour:
      'Tab walks inputs, header, grid and footer in a fixed order; with closeOnTabOut the popup closes when Tab leaves it.',
    props: range({ open: true, closeOnTabOut: true }),
  },
  'DATE-A14-F03': {
    title: 'Focus placement on open and restoration on close',
    behaviour:
      'Opening focuses the range start; closing returns focus to the end input with restoreFocus="end-input".',
    props: range({
      defaultRangeValue: { start: '2024-03-03', end: '2024-03-07' },
      initialFocus: 'selection-start',
      restoreFocus: 'end-input',
      open: true,
    }),
  },
  'DATE-A14-F04': {
    title: 'Grid semantics for the day calendar',
    behaviour:
      'The month is a role=grid with column headers carrying full weekday names while showing abbreviations.',
    props: range({ open: true, showWeekNumbers: true, weekdayFormat: 'short' }),
  },
  'DATE-A14-F08': {
    title: 'Day cell accessible names and state descriptions',
    behaviour:
      'Each day is named by its full date; range state and custom text from dayDescriptionFormatter appear in the description.',
    props: range({
      open: true,
      defaultRangeValue: { start: '2024-03-03', end: '2024-03-07' },
      inRangeLabel: 'in range',
    }),
  },
  'DATE-A14-F13': {
    title: 'Typed-input validation errors',
    behaviour:
      'Type a date before the minimum in either input to see aria-invalid and a custom error message.',
    props: range({
      min: '2024-03-15',
      errorMessages: { min: 'Pick today or later, for example 2024-03-20.' },
    }),
  },
  'DATE-A14-F15': {
    title: 'Minimum target sizes across densities',
    behaviour:
      'Day cells keep at least 24px in compact density; touchTargetMode="auto" grows them to a 44px touch target.',
    props: range({
      open: true,
      density: 'comfortable',
      touchTargetMode: 'auto',
    }),
  },
  'DATE-A14-F17': {
    title: 'High-contrast theme and prefers-contrast',
    behaviour:
      'contrast="high" strengthens range fill and outlines; contrast="auto" follows prefers-contrast: more.',
    props: range({
      open: true,
      contrast: 'auto',
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A14-F21': {
    title: 'Range preview parity for keyboard and pointer',
    behaviour:
      'With a start set and the end pending, hovering or arrowing shades the range and the focused cell describes its length.',
    props: range({
      open: true,
      showKeyboardPreview: true,
      defaultRangeValue: { start: '2024-03-03', end: null },
      previewDescriptionTemplate: 'would be {n} nights',
    }),
  },
  'DATE-A14-F22': {
    title: 'Single-pointer alternative to drag-adjusting ranges',
    behaviour:
      'Drag selection is optional: every outcome is also reachable with two clicks or Shift+Arrow keys.',
    props: range({
      open: true,
      dragSelect: true,
      shiftExtend: true,
      adjustMode: 'tap-to-move',
      defaultRangeValue: { start: '2024-03-03', end: '2024-03-07' },
    }),
  },
  'DATE-A14-F26': {
    title: 'Screen-reader test matrix and expected-output scripts',
    behaviour:
      'Walk the live picker with a screen reader and compare to the expected spoken output (docs tooling: matrix limited to this demo).',
    props: range({ open: true }),
  },
};
