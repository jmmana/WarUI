/** What loads the event catalogue: its options, or a listener for one of its events. */
export const eventCatalogueFeature = {
  props: {
    eventCatalogue: undefined,
    emitOnPropChange: undefined,
    rangeHoverEvents: undefined,
    onPickerEvent: undefined,
    inputRef: undefined,
  },
  events: [
    'change', 'input', 'accept', 'open', 'close', 'focus', 'blur', 'view-change', 'month-navigate',
    'error', 'range-progress', 'before-open', 'before-close', 'before-change',
  ].map((name) => `war-picker-${name}`),
  load: () => import('../features/events.js'),
};
