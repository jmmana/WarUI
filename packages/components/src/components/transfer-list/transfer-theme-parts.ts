

/** The documented part names. */
export const transferParts = [
  'select-all',
  'sort',
  'label',
  'root',
  'base',
  'panel',
  'panel-source',
  'panel-target',
  'pane',
  'header',
  'title',
  'count',
  'search',
  'search-input',
  'search-icon',
  'list',
  'item',
  'item-checkbox',
  'item-label',
  'item-icon',
  'item-check',
  'item-move',
  'actions',
  'buttons',
  'button',
  'button-move-right',
  'button-move-left',
  'button-move-all-right',
  'button-move-all-left',
  'button-forward',
  'button-back',
  'empty',
  'no-results',
  'footer',
  'live',
  'error',
  'history',
  'summary',
  'group-header',
  'order-buttons',
  'tabs',
  'hint',
  'remove',
  'history-button',
  'history-undo',
  'history-redo',
  'toolbar',
  'sort-direction',
  'item-main',
  'order-button',
  'bucket-button',
  'icon',
  'checkbox',
  'counter',
  'counts',
  'pending',
  'group-count',
  'empty-icon',
] as const;

export type WarTransferPart = (typeof transferParts)[number];

export interface TransferPartState {
  selected: boolean;
  disabled: boolean;
  focused: boolean;
  side: string;
}

export type TransferClassName =
  string | ((state: TransferPartState) => string | undefined);

/** The state attributes every themed row or panel can expose. */
export const transferStateAttributes = [
  'data-selected',
  'data-disabled',
  'data-focus-visible',
  'data-dragging',
  'data-drop-target',
  'data-side',
  'data-empty',
  'data-transferring',
] as const;
