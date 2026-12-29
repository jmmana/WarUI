/** The public event names of the date and time picker. */
/** Every event name the picker raises through `subscribe()`, without the `war-` prefix. */
export const warDateTimeEventNames = [
  'value-input',
  'value-change',
  'invalid',
  'range-change',
  'range-start',
  'range-endpoint-change',
  'range-invalid',
  'view-change',
  'current-view-change',
  'active-date-change',
  'navigation',
  'open-change',
  'before-open',
  'before-close',
  'before-selection-change',
  'validation',
  'validity-change',
  'draft-change',
  'cleared',
  'announce',
] as const;
