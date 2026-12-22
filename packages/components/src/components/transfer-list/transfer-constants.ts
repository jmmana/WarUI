export const MODEL_PROPS = [
  'textField',
  'valueField',
  'itemDisabledField',
  'treeMode',
  'childrenField',
  'parentField',
  'items',
  'fieldNames',
  'getItemKey',
  'getItemLabel',
  'keyEquality',
  'isItemDisabled',
  'isItemLocked',
  'disabledField',
  'lockedField',
  'disabledReasonField',
  'lockedReasonField',
];
/** Tells whether object. */
export const isObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object';
export const TRANSFER_ALIAS: Record<string, string> = {
  change: 'modelValue',
  searchchange: 'search',
  selectionchange: 'selection',
};
export const TRANSFER_STATE_EVENTS = new Set([
  'change',
  'selectionchange',
  'filterstatechange',
  'reorder',
]);
export const TRANSFER_PERSIST = new Set([
  'change',
  'selectionchange',
  'searchchange',
  'sortchange',
  'filterstatechange',
]);
