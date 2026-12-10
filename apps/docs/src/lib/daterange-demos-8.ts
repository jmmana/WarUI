import type { Feature } from './datetime-feature.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});

export const rangeDemos8: Record<string, Feature> = {
  // ---- A03 text input -----------------------------------------------------
  'DATE-A03-F11': {
    title: 'Custom parser hook and keyword tokens',
    behaviour:
      'Type "today" or "this week" in the input and press Enter: keywordTokens turn the keyword into a range.',
    props: range({
      showInput: true,
      keywordTokens: {
        today: { start: '2024-03-15', end: '2024-03-15' },
        'this week': { start: '2024-03-11', end: '2024-03-17' },
      },
    }),
  },
  'DATE-A03-F25': {
    title: 'Undo/redo in the range field',
    behaviour:
      'Pick ranges, then press Ctrl+Z / Ctrl+Y (or Shift+Ctrl+Z) in the input, or use the buttons.',
    props: range({ showInput: true, historyLimit: 20 }),
    setup: (h) => {
      h.button('Undo', () => h.el.undo());
      h.button('Redo', () => h.el.redo());
    },
  },
  'DATE-A03-F27': {
    title: 'Native form integration and serialization',
    behaviour:
      'With startName and endName the range is submitted as two form entries; the log shows the FormData.',
    props: range({ startName: 'check-in', endName: 'check-out', name: 'stay' }),
    setup: (h) => {
      h.button('Show form data', () => {
        const form = h.el.closest('form');
        h.log(form ? JSON.stringify([...new FormData(form)]) : 'no form');
      });
    },
  },
};
