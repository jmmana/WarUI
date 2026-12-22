/** Detail of the `war-click` event. */
export interface WarChipClickDetail {
  variant: string;
  value: string;
  data: unknown;
}

/** Detail of the `war-change` event. */
export interface WarChipChangeDetail {
  selected: boolean;
  value: string;
  data: unknown;
}

/** Detail of the `war-remove` event. */
export interface WarChipRemoveDetail {
  value: string;
  label: string;
  data: unknown;
}

/** Detail of the `war-suggest` event. */
export interface WarChipSuggestDetail {
  value: string;
  data: unknown;
}

/** Detail of the `war-pin` event. */
export interface WarChipPinDetail {
  value: string;
  label: string;
  data: unknown;
  pinned: boolean;
}

/** Detail of the `war-menu-toggle` event. */
export interface WarChipMenuToggleDetail {
  open: boolean;
}

/** Detail of the `war-menu-select` event. */
export interface WarChipMenuSelectDetail {
  action: string;
  value: string;
  data: unknown;
}

/** Detail of the `war-interaction` event. */
export interface WarChipInteractionDetail {
  component: string;
  action: string;
  variant: string;
}

/** Detail of the `war-removed` event. */
export interface WarChipRemovedDetail {
  value: string;
  label: string;
}

/** Detail of the `war-undo` event. */
export interface WarChipUndoDetail {
  value: string;
  label: string;
}

/** Detail of the `war-localechange` event. */
export interface WarChipLocalechangeDetail {
  locale: string;
  direction: string;
}

/** Detail of the `war-key` event. */
export interface WarChipKeyDetail {
  key: string;
  action: string;
  variant: string;
}

/** Detail of the `war-announce` event. */
export interface WarChipAnnounceDetail {
  message: string;
}

/** Detail of the `war-chip-color-invalid` event. */
export interface WarChipColorInvalidDetail {
  color: string;
}

/** Detail of the `war-chip-color-contrast` event. */
export interface WarChipColorContrastDetail {
  color: string;
  contrastRatio: number;
  passesAA: boolean;
}

/** Detail of the `war-chip-tooltip-toggle` event. */
export interface WarChipTooltipToggleDetail {
  open: boolean;
  placement: string;
}

/** Every event of `WarChip` with its typed detail. */
export interface WarChipEventMap {
  'war-click': CustomEvent<WarChipClickDetail>;
  'war-change': CustomEvent<WarChipChangeDetail>;
  'war-remove': CustomEvent<WarChipRemoveDetail>;
  'war-suggest': CustomEvent<WarChipSuggestDetail>;
  'war-pin': CustomEvent<WarChipPinDetail>;
  'war-menu-toggle': CustomEvent<WarChipMenuToggleDetail>;
  'war-menu-select': CustomEvent<WarChipMenuSelectDetail>;
  'war-interaction': CustomEvent<WarChipInteractionDetail>;
  'war-removed': CustomEvent<WarChipRemovedDetail>;
  'war-undo': CustomEvent<WarChipUndoDetail>;
  'war-localechange': CustomEvent<WarChipLocalechangeDetail>;
  'war-key': CustomEvent<WarChipKeyDetail>;
  'war-announce': CustomEvent<WarChipAnnounceDetail>;
  'war-chip-color-invalid': CustomEvent<WarChipColorInvalidDetail>;
  'war-chip-color-contrast': CustomEvent<WarChipColorContrastDetail>;
  'war-chip-tooltip-toggle': CustomEvent<WarChipTooltipToggleDetail>;
}

export type WarChipEventName = keyof WarChipEventMap;
