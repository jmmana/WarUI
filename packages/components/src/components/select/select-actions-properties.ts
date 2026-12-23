import type { PropertyDeclarations } from 'lit';
import type { WarSelectCounts, WarSelectPanelContext, WarSelectActionItem, WarSelectActionName } from './select-actions.js';
import { SelectRender } from './select-render.js';


/** Panel header, footer, select-all and shortcut properties with their defaults. */
export abstract class SelectActionsProperties extends SelectRender {
  static override properties: PropertyDeclarations = {
    hidePanelHeader: { type: Boolean, attribute: 'hide-panel-header' },
    hidePanelFooter: { type: Boolean, attribute: 'hide-panel-footer' },
    renderPanelHeader: { attribute: false },
    renderPanelFooter: { attribute: false },
    selectAllControl: { attribute: 'select-all-control' },
    selectAllScope: { attribute: 'select-all-scope' },
    selectAllOverflow: { attribute: 'select-all-overflow' },
    showClearAll: { type: Boolean, attribute: 'show-clear-all' },
    showSelectedCount: { type: Boolean, attribute: 'show-selected-count' },
    selectedCountFormat: { attribute: 'selected-count-format' },
    actionsPosition: { attribute: 'actions-position' },
    showSelectedOnly: { type: Boolean, attribute: 'show-selected-only' },
    selectedOnly: { type: Boolean, attribute: 'selected-only' },
    keepSelectedOnly: { type: Boolean, attribute: 'keep-selected-only' },
    disableApplyWhenPristine: {
      type: Boolean,
      attribute: 'disable-apply-when-pristine',
    },
    showPendingChanges: { type: Boolean, attribute: 'show-pending-changes' },
    pendingDismiss: { attribute: 'pending-dismiss' },
    actionShortcuts: { attribute: false },
    keyBindings: { attribute: false },
    platform: {},
    disableShortcuts: { type: Boolean, attribute: 'disable-shortcuts' },
    actionItems: { attribute: false },
  };


  declare hidePanelHeader: boolean;

  declare hidePanelFooter: boolean;

  /** Custom header content, redrawn with the live context. */
  declare renderPanelHeader:
    ((context: WarSelectPanelContext) => unknown) | undefined;

  declare renderPanelFooter:
    ((context: WarSelectPanelContext) => unknown) | undefined;

  /** `button` only adds; `checkbox` adds or removes. */
  declare selectAllControl: 'checkbox' | 'button';

  /** Whether select-all takes the search results or every option. */
  declare selectAllScope: 'filtered' | 'all';

  /** What select-all does when `max-selected` cannot hold everything. */
  declare selectAllOverflow: 'fill' | 'disable';

  declare showClearAll: boolean;

  declare showSelectedCount: boolean;

  declare selectedCountFormat:
    'selected' | 'of' | ((counts: WarSelectCounts) => string);

  declare actionsPosition: 'header' | 'footer';

  /** Shows the toggle that lists only the chosen options. */
  declare showSelectedOnly: boolean;

  declare selectedOnly: boolean;

  declare keepSelectedOnly: boolean;

  declare disableApplyWhenPristine: boolean;

  declare showPendingChanges: boolean;

  /** What closing does with a choice that was not confirmed. */
  declare pendingDismiss: 'discard' | 'apply' | 'keep';

  declare actionShortcuts: Partial<Record<WarSelectActionName, string>>;

  declare disableShortcuts: boolean;

  /** Remaps or disables (empty string) shortcuts by action name. */
  declare keyBindings: Partial<Record<string, string>>;

  /** Decides what `mod` means; `auto` reads the browser. */
  declare platform: 'auto' | 'mac' | 'windows' | 'linux';

  declare actionItems: readonly WarSelectActionItem[];

  /** Sets the panel area and bulk action properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
        hidePanelHeader: false,
        hidePanelFooter: false,
        selectAllControl: 'checkbox',
        selectAllScope: 'filtered',
        selectAllOverflow: 'fill',
        showClearAll: false,
        showSelectedCount: false,
        selectedCountFormat: 'selected',
        actionsPosition: 'header',
        showSelectedOnly: false,
        selectedOnly: false,
        keepSelectedOnly: false,
        disableApplyWhenPristine: false,
        showPendingChanges: false,
        pendingDismiss: 'discard',
        actionShortcuts: {},
        keyBindings: {},
        platform: 'auto',
        disableShortcuts: false,
        actionItems: [],
      });
  }
}
