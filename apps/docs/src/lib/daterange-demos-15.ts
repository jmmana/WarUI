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

export const rangeDemos15: Record<string, Feature> = {
  'DATE-A13-F06': {
    title: 'Layered Escape behaviour',
    behaviour:
      'With escapeBehavior=layered, Escape first cancels a half-picked range, then closes the popup.',
    props: range({ escapeBehavior: 'layered', open: true }),
  },
  'DATE-A13-F08': {
    title: 'Keyboard range preview',
    behaviour:
      'After picking a start, arrow keys highlight the tentative range up to the focused day.',
    props: range({ showKeyboardPreview: true, open: true }),
  },
  'DATE-A13-F26': {
    title: 'Programmatic key action and focus API',
    behaviour:
      'executeKeyAction(), focusDate() and getFocusedDate() reuse the keyboard logic from code.',
    props: range({ open: true }),
  },
  'DATE-A13-F28': {
    title: 'Held-key auto-repeat performance',
    behaviour:
      'Each arrow move emits focused-date-change while rendering is batched by Lit, so held keys stay in sync.',
    props: range({ open: true }),
  },
};
