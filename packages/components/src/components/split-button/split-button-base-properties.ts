import { SplitButtonBaseApi } from './split-button-base-api.js';
import { WarDropdown, type WarDropdownItem } from '../dropdown/war-dropdown.js';
import type { WarSplitButtonMode, WarSplitButtonAppearance, WarSplitButtonColor, WarSplitButtonSize, WarSplitButtonType, WarSplitButtonStorage, WarSplitButtonLoadingPlacement, WarSplitButtonTrackDetail } from './split-button-types.js';
import { boolDefaultTrue } from './split-button-constants.js';

/** Tabla de propiedades reactivas, declaraciones y valores iniciales de `WarSplitButton`. */
export class SplitButtonBaseProperties extends SplitButtonBaseApi {
  static override properties = {
    ...SplitButtonBaseApi.properties,
    ...WarDropdown.properties,
    mode: { reflect: true },
    appearance: { reflect: true },
    color: { reflect: true },
    controlSize: { reflect: true, attribute: 'control-size' },
    primaryIcon: { attribute: 'primary-icon' },
    primaryBadge: { attribute: 'primary-badge' },
    primaryAction: { attribute: false },
    primaryOpensMenu: { type: Boolean, attribute: 'primary-opens-menu' },
    menuDisabled: { type: Boolean, attribute: 'menu-disabled' },
    menuLoading: { type: Boolean, attribute: 'menu-loading' },
    loadingLabel: { attribute: 'loading-label' },
    triggerLabel: { attribute: 'trigger-label' },
    promoteOnSelect: { type: Boolean, attribute: 'promote-on-select' },
    selectedItemId: { attribute: 'selected-item-id' },
    onBeforeSelect: { attribute: false },
    confirmAction: { attribute: false },
    fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
    minMatchWidth: { type: Boolean, attribute: 'min-match-width' },
    animated: { converter: boolDefaultTrue },
    keyboardMenu: { converter: boolDefaultTrue, attribute: 'keyboard-menu' },
    allowAltArrowOpen: {
      converter: boolDefaultTrue,
      attribute: 'allow-alt-arrow-open',
    },
    showDivider: { converter: boolDefaultTrue, attribute: 'show-divider' },
    rotateChevron: { converter: boolDefaultTrue, attribute: 'rotate-chevron' },
    submenuPlacement: { reflect: true, attribute: 'submenu-placement' },
    type: { reflect: true },
    persistSelectionKey: { attribute: 'persist-selection-key' },
    storageType: { attribute: 'storage-type' },
    actionCompleteHook: { attribute: false },
    actionErrorHook: { attribute: false },
    trackHook: { attribute: false },
    primaryShortcut: { attribute: 'primary-shortcut' },
    showShortcut: { type: Boolean, attribute: 'show-shortcut' },
    platformOverride: { attribute: 'platform-override' },
    visibleWhen: { attribute: false },
    context: { attribute: false },
    announceChanges: {
      converter: boolDefaultTrue,
      attribute: 'announce-changes',
    },
    announceTemplate: { attribute: 'announce-template' },
    loadingPlacement: { reflect: true, attribute: 'loading-placement' },
    spoken: { state: true },
  };

  declare mode: WarSplitButtonMode;

  declare appearance: WarSplitButtonAppearance;

  declare color: WarSplitButtonColor;

  declare controlSize: WarSplitButtonSize;

  declare primaryIcon: string;

  declare primaryBadge: string;

  /** Runs on the primary button; a returned promise shows the busy state. */
  declare primaryAction: (() => unknown) | undefined;

  declare primaryOpensMenu: boolean;

  declare menuDisabled: boolean;

  declare menuLoading: boolean;

  declare loadingLabel: string;

  declare triggerLabel: string;

  /** The chosen entry becomes the primary action. */
  declare promoteOnSelect: boolean;

  declare selectedItemId: string;

  /** Return `false` to stop an entry from running. */
  declare onBeforeSelect:
    ((item: WarDropdownItem) => boolean | Promise<boolean>) | undefined;

  /** Answers `confirmMessage`; the browser dialog when unset. */
  declare confirmAction:
    | ((message: string, item: WarDropdownItem) => boolean | Promise<boolean>)
    | undefined;

  declare fullWidth: boolean;

  declare minMatchWidth: boolean;

  declare animated: boolean;

  declare keyboardMenu: boolean;

  declare allowAltArrowOpen: boolean;

  declare showDivider: boolean;

  declare rotateChevron: boolean;

  declare submenuPlacement: 'start' | 'end';

  /** `submit` and `reset` act on the surrounding form. */
  declare type: WarSplitButtonType;

  /** Keeps the promoted entry in browser storage under this key. */
  declare persistSelectionKey: string;

  declare storageType: WarSplitButtonStorage;

  declare actionCompleteHook: ((id: string) => void) | undefined;

  declare actionErrorHook: ((id: string, error: unknown) => void) | undefined;

  declare trackHook: ((detail: WarSplitButtonTrackDetail) => void) | undefined;

  /** Page shortcut of the primary action, for example `mod+s`. */
  declare primaryShortcut: string;

  declare showShortcut: boolean;

  /** Forces the modifier names of a platform. */
  declare platformOverride: 'mac' | 'other' | undefined;

  /** Return `false` to leave an entry out; receives `context`. */
  declare visibleWhen:
    ((item: WarDropdownItem, context: unknown) => boolean) | undefined;

  declare context: unknown;

  declare announceChanges: boolean;

  /** Announced when the primary action changes; `{label}` is replaced. */
  declare announceTemplate: string;

  declare loadingPlacement: WarSplitButtonLoadingPlacement;

  declare private spoken: string;
}
