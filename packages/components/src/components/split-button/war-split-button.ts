import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarDropdown } from '../dropdown/war-dropdown.js';
import { splitButtonStyles } from './split-button-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { WarSplitButtonMode, WarSplitButtonAppearance, WarSplitButtonColor, WarSplitButtonSize, WarSplitButtonType, WarSplitButtonStorage, WarSplitButtonLoadingPlacement, WarSplitButtonTrackDetail, WarSplitButtonClickDetail, WarSplitButtonToggleDetail } from './split-button-types.js';
import { SplitButtonBaseProperties } from './split-button-base-properties.js';

export type { WarSplitButtonMode, WarSplitButtonAppearance, WarSplitButtonColor, WarSplitButtonSize, WarSplitButtonType, WarSplitButtonStorage, WarSplitButtonLoadingPlacement, WarSplitButtonTrackDetail, WarSplitButtonClickDetail, WarSplitButtonToggleDetail } from './split-button-types.js';

/**
 * A primary action button joined to a menu of related actions. The menu is the
 * one of `war-dropdown`, so submenus, checkable items and search work the same.
 * Entries come from `items` or from `war-menu-item` children. Set the primary
 * text with `label`.
 * @tag war-split-button
 * @slot prefix - Content before the primary label.
 * @slot suffix - Content after the primary label.
 * @slot trigger-icon - Replaces the chevron.
 * @slot menu-header - Fixed content above the menu entries.
 * @slot menu-footer - Fixed content below the menu entries.
 * @fires {CustomEvent<WarSplitButtonClickDetail>} war-click - The primary action ran; cancel it to skip `primaryAction`.
 * @fires {CustomEvent<WarSplitButtonToggleDetail>} war-toggle - The menu opened or closed.
 * @fires {CustomEvent<WarSplitButtonToggleDetail>} war-open - The menu opened.
 * @fires {CustomEvent<WarSplitButtonToggleDetail>} war-close - The menu closed.
 * @fires {CustomEvent<{id: string, error: string}>} war-action-error - An action or guard threw.
 * @fires {CustomEvent<{id: string}>} war-action-complete - An action finished.
 * @fires {CustomEvent<WarSplitButtonTrackDetail>} war-track - Local usage record; nothing is sent.
 * @csspart base - The joined control.
 * @csspart primary-button - The main button.
 * @csspart trigger-button - The menu button.
 * @csspart divider - Line between both buttons.
 * @csspart panel - The floating menu.
 * @csspart item - One entry.
 */
export class WarSplitButton extends SplitButtonBaseProperties {
  static override properties = {
    ...SplitButtonBaseProperties.properties,
  };

  static override styles: CSSResultGroup = [
    WarDropdown.styles,
    splitButtonStyles,
  ];

  /** Loaded when one of their properties is set; `split-button/full` loads all. */
  static override features = defineFeatures({
    ...WarDropdown.features,
    persist: {
      props: { persistSelectionKey: '', storageType: 'local' },
      load: () => import('./features/persist.js'),
    },
    shortcut: {
      props: {
        primaryShortcut: '',
        showShortcut: false,
        platformOverride: undefined,
      },
      load: () => import('./features/shortcut.js'),
    },
    announce: {
      props: {
        announceChanges: true,
        announceTemplate: 'Primary action: {label}',
      },
      load: () => import('./features/announce.js'),
    },
    actions: {
      props: {
        onBeforeSelect: undefined,
        confirmAction: undefined,
        visibleWhen: undefined,
        context: undefined,
        promoteOnSelect: false,
      },
      load: () => import('./features/actions.js'),
    },
    hooks: {
      props: {
        trackHook: undefined,
        actionCompleteHook: undefined,
        actionErrorHook: undefined,
      },
      load: () => import('./features/hooks.js'),
    },
  });

  constructor() {
    super();
    Object.assign(this, {
      placement: 'bottom-end',
      mode: 'split',
      appearance: 'solid',
      color: 'primary',
      controlSize: 'md',
      primaryIcon: '',
      primaryBadge: '',
      primaryOpensMenu: false,
      menuDisabled: false,
      menuLoading: false,
      loadingLabel: '',
      triggerLabel: '',
      promoteOnSelect: false,
      selectedItemId: '',
      fullWidth: false,
      minMatchWidth: false,
      animated: true,
      keyboardMenu: true,
      allowAltArrowOpen: true,
      showDivider: true,
      rotateChevron: true,
      submenuPlacement: 'end',
      type: 'button',
      persistSelectionKey: '',
      storageType: 'local',
      primaryShortcut: '',
      showShortcut: false,
      announceChanges: true,
      announceTemplate: 'Primary action: {label}',
      loadingPlacement: 'prefix',
      printMode: 'hide',
      spoken: '',
    });
  }
}

defineWarElement('split-button', WarSplitButton);

/** Registers an independent copy as `<prefix>-split-button`. */
export function defineWarSplitButton(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): string {
  const tag = `${prefix}-split-button`;
  if (registry.get(tag)) return tag;
  return defineWarElement('split-button', class extends WarSplitButton {}, {
    prefix,
    registry,
  });
}
