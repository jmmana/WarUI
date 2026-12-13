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
  // ---- A05 navigation -----------------------------------------------------
  'DATE-A05-F14': {
    title: 'Animated month transitions',
    behaviour:
      'Month changes slide in the direction of travel (or fade); nothing animates under prefers-reduced-motion.',
    props: range({ navigationAnimation: 'slide' }),
    setup: (h) => {
      for (const kind of ['slide', 'fade'])
        h.button(`navigationAnimation = ${kind}`, () => {
          h.el.navigationAnimation = kind as 'slide';
        });
    },
  },
  'DATE-A05-F25': {
    title: 'Cancelable navigation events',
    behaviour:
      'before-navigate carries source, direction and target; this demo cancels navigation past June 2024 and redirects backwards to today.',
    props: range(),
    setup: (h) => {
      h.el.addEventListener('war-before-navigate', (e) => {
        const d = (
          e as CustomEvent<{
            target: string;
            source: string;
            redirectTo: (d: string) => void;
          }>
        ).detail;
        h.log(`${d.source} -> ${d.target}`);
        if (d.target > '2024-06-30') {
          e.preventDefault();
          h.log('blocked');
        }
      });
    },
  },
};
