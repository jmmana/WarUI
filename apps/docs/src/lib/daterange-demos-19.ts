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

export const rangeDemos19: Record<string, Feature> = {
  'DATE-A20-F14': {
    title: 'Partial range submission policy',
    behaviour:
      'A start without an end is reported through the range-invalid event and required validation.',
    props: range({
      required: true,
      defaultRangeValue: { start: '2024-03-11', end: null },
    }),
  },
  'DATE-A20-F15': {
    title: 'Timezone-safe date-only values',
    behaviour:
      'Date-only values are plain ISO days, so no zone can shift them.',
    props: range({
      timeZone: 'Pacific/Auckland',
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A20-F16': {
    title: 'React Hook Form integration',
    behaviour:
      'The React adapter binds value, name and blur; the demo shows the underlying element contract.',
    props: range({ name: 'stay', required: true }),
  },
  'DATE-A20-F17': {
    title: 'Formik and Final Form integration (React)',
    behaviour:
      'Adapters reuse the same value, name and blur contract; demo shows the element.',
    props: range({ name: 'stay' }),
  },
  'DATE-A20-F18': {
    title: 'Angular Reactive and template-driven forms',
    behaviour:
      'The Angular wrapper implements ControlValueAccessor over this element; demo shows the element.',
    props: range({ name: 'stay', required: true }),
  },
  'DATE-A20-F19': {
    title: 'Vue v-model and VeeValidate integration',
    behaviour:
      'The Vue wrapper maps v-model to the range value; demo shows the element.',
    props: range({ name: 'stay' }),
  },
  'DATE-A20-F20': {
    title: 'Svelte binding and progressive form actions',
    behaviour:
      'Plain element events bind in Svelte; startName and endName post with a native form.',
    props: range({ startName: 'from', endName: 'to' }),
  },
  'DATE-A20-F21': {
    title: 'Schema validation error mapping (Zod/Yup/Valibot)',
    behaviour:
      'Set a custom message from a schema result with setCustomValidity-style errors; mapping helper not built.',
    props: range({ required: true }),
  },
  'DATE-A20-F23': {
    title: 'Autofill and autocomplete compatibility',
    behaviour:
      'The inputs opt out of browser autofill so it cannot overwrite a typed range.',
    props: range({ startName: 'from', endName: 'to' }),
  },
  'DATE-A20-F24': {
    title: 'Progressive enhancement with a no-JS fallback',
    behaviour:
      'Native name, min, max and required carry over; a no-JS fallback markup is not generated.',
    props: range({
      name: 'stay',
      min: '2024-03-01',
      max: '2024-03-31',
      required: true,
    }),
  },
  'DATE-A20-F25': {
    title: 'Accessible validation announcements and focus management',
    behaviour:
      'reportValidity() focuses the failing input and the error is announced politely.',
    props: range({ required: true, name: 'stay' }),
  },
  'DATE-A21-F08': {
    title: 'Focus and blur events per input',
    behaviour:
      'Focus and blur events say which input fired (see the event log).',
    props: range({}),
  },
  'DATE-A21-F10': {
    title: 'Imperative focus and blur targeting',
    behaviour: 'focusPart() moves focus to one part from code.',
    props: range({ open: true }),
  },
  'DATE-A21-F12': {
    title: 'navigateTo method',
    behaviour:
      'navigateTo(date) scrolls the calendar to the month containing the date.',
    props: range({ open: true }),
  },
  'DATE-A21-F14': {
    title: 'State query methods',
    behaviour:
      'getRange() and getState() return the range, open state and visible month.',
    props: range({
      open: true,
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' },
    }),
  },
  'DATE-A21-F17': {
    title: 'Cancellable beforeNavigate',
    behaviour:
      'Month navigation can be cancelled in a keyboard-command listener; no dedicated beforeNavigate event.',
    props: range({ open: true }),
  },
  'DATE-A21-F18': {
    title: 'Async beforeCommit veto',
    behaviour:
      'Commit can be vetoed through validators; asynchronous waitUntil is a limit of this demo.',
    props: range({ open: true }),
  },
  'DATE-A21-F19': {
    title: 'Guaranteed event ordering',
    behaviour:
      'Events fire in a fixed order (see the event log); sequence numbers and timestamps are a limit of this demo.',
    props: range({ open: true }),
  },
  'DATE-A21-F20': {
    title: 'Origin metadata and filtering programmatic events',
    behaviour:
      'Events report source api or user, so listeners can ignore programmatic changes.',
    props: range({ open: true }),
  },
  'DATE-A21-F21': {
    title: 'Subscription API: on, off, once and AbortSignal',
    behaviour:
      'Standard addEventListener with once and signal options works on the element.',
    props: range({ open: true }),
  },
  'DATE-A21-F22': {
    title: 'Consistent event model across framework adapters',
    behaviour:
      'Adapters expose the same events as onChange, v-on and (event) bindings; demo shows the element.',
    props: range({ open: true }),
  },
  'DATE-A21-F23': {
    title: 'Lifecycle events and method availability',
    behaviour:
      'updateComplete resolves when the element is ready; limit: no destroy error type.',
    props: range({ open: true }),
  },
  'DATE-A21-F24': {
    title: 'TypeScript event map and method typings',
    behaviour:
      'Typed events and methods ship in the package types; demo shows the element.',
    props: range({ open: true }),
  },
  'DATE-A21-F25': {
    title: 'Deprecation policy with runtime warnings',
    behaviour:
      'devWarnings logs deprecated usage once; no deprecated aliases exist yet.',
    props: range({ open: true, devWarnings: true }),
  },
  'DATE-A21-F26': {
    title: 'Public API stability manifest',
    behaviour:
      'The generated custom-elements manifest lists the public API; stability tags are a limit.',
    props: range({ open: true }),
  },
};
