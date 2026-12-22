import { type CSSResultGroup, type PropertyValues } from 'lit';
import {
  defineFeatures,
  featureModule,
  loadFeature,
} from '../../base/features.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Activation from './features/activation.js';
import { defineWarElement } from '../../base/registration.js';

import { contextMenuStyles } from './context-menu-styles.js';
import { WarDropdown, type WarDropdownItem } from '../dropdown/war-dropdown.js';

import { getContextMenuHost } from './context-menu-host.js';
import { ContextMenuBaseItems } from './context-menu-base-items.js';
import { type WarContextMenuItem } from './context-menu-types.js';

/**
 * Menu opened by right click, long press, the context-menu key or code.
 * Put the target area in the `trigger` slot, or point `targets` at many elements.
 * Items, selection, submenus and search work as in `war-dropdown`.
 * @tag war-context-menu
 * @slot trigger - The area that owns the menu.
 * @fires {CustomEvent<{id: string}>} war-before-select - Cancel it to ignore the choice.
 * @fires {CustomEvent<{id: string, error: string}>} war-action-error - An item action threw.
 */
export class WarContextMenu extends ContextMenuBaseItems {
  constructor() {
    super();
    Object.assign(this, {
      trigger: 'contextmenu longpress',
      placement: 'right-start',
      offset: 2,
      targets: '',
      confirmDestructive: false,
      confirmLabel: '',
      undoLabel: '',
      selectionCount: 0,
      stagger: 0,
      returnFocus: true,
    } satisfies Partial<Record<string, unknown>>);
  }

  /** Diagnostics load when `contrastReport()` or `validate()` is called. */
  static override features = defineFeatures({
    ...WarDropdown.features,
    activation: {
      props: [] as string[],
      load: () => import('./features/activation.js'),
    },
    diagnostics: {
      props: [] as string[],
      load: () => import('./features/diagnostics.js'),
    },
  });

  static override properties = {
    ...WarDropdown.properties,
    targets: {},
    contextItems: { attribute: false },
    contextData: { attribute: false },
    confirmDestructive: { type: Boolean, attribute: 'confirm-destructive' },
    confirmLabel: { attribute: 'confirm-label' },
    undoLabel: { attribute: 'undo-label' },
    selectionCount: { type: Number, attribute: 'selection-count' },
    stagger: { type: Number },
  };

  static override styles: CSSResultGroup = contextMenuStyles;

  declare items: readonly WarContextMenuItem[] | undefined;

  /** CSS selector of elements anywhere in the page that open this menu. */
  declare targets: string;

  /** Builds the items for what was right-clicked. */
  declare contextItems:
    ((context: unknown) => readonly WarContextMenuItem[]) | undefined;

  /** Data of the last target: `openAt` data or the target's `data-*` attributes. */
  declare contextData: unknown;

  declare confirmDestructive: boolean;

  declare confirmLabel: string;

  declare undoLabel: string;

  declare selectionCount: number;

  /** Delay between item entrances in milliseconds. */
  declare stagger: number;

  override connectedCallback(): void {
    const host = getContextMenuHost(this);
    super.connectedCallback();
    host.bindOwnTriggers();
    host.bindDelegatedTrigger();
    host.setContrastWarning();
  }

  override visibleItems(items?: readonly WarDropdownItem[]): WarDropdownItem[] {
    const host = getContextMenuHost(this);
    const seen = new Set<string>();
    const list = super.visibleItems(items).filter((item) => {
      const ok =
        !!item &&
        !!item.id &&
        !seen.has(item.id) &&
        !(item as WarContextMenuItem).hidden;
      if (ok) seen.add(item.id);
      // Lazy parents behave as parents before their first load.
      if (ok && (item as WarContextMenuItem).load) item.children ??= [];
      return ok;
    });
    const extra: WarDropdownItem[] = [];
    if (this.selectionCount > 1)
      extra.push({
        id: '__count',
        type: 'label',
        label: `${this.format.number(this.selectionCount)} ✓`,
      });
    if (host.undoStack && !items)
      list.push({
        id: '__undo',
        label: this.undoLabel || `↶ ${host.undoStack.item.label}`,
      });
    return [...extra, ...list];
  }

  override async activateItem(item: WarDropdownItem | string): Promise<void> {
    const choose = (found: WarContextMenuItem) => super.activateItem(found);
    const feature =
      featureModule<typeof Activation>(this, 'activation') ??
      (await loadFeature<typeof Activation>(this, 'activation'));
    await feature?.handleActivation(getContextMenuHost(this), item, choose);
  }

  protected override openSubmenu(id: string, focusChild: boolean): void {
    const open = (next: string, focus: boolean) =>
      super.openSubmenu(next, focus);
    handleFeatureCall<typeof Activation>(this, 'activation', (feature) =>
      feature.handleSubmenu(getContextMenuHost(this), id, focusChild, open),
    );
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getContextMenuHost(this);
    super.willUpdate(changed);
    if (!changed.has('open')) return;
    if (!this.open) host.pending = '';
    // Ready before the first choice: an action may need the user's gesture.
    else
      handleFeatureCall<typeof Activation>(this, 'activation', () => undefined);
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.stagger)
      handleFeatureCall<typeof Activation>(this, 'activation', (feature) =>
        feature.setStagger(getContextMenuHost(this)),
      );
  }

  /** A context menu has no button of its own. */
  protected override renderTrigger(): unknown {
    return super.renderTriggerSlot();
  }
}

defineWarElement('context-menu', WarContextMenu);

export { type WarContextMenuItem } from './context-menu-types.js';
