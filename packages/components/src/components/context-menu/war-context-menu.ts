import { type CSSResultGroup, type PropertyValues } from 'lit';
import {
  defineFeatures,
  featureModule,
  loadFeature,
} from '../../base/features.js';
import type * as Activation from './features/activation.js';
import { defineWarElement } from '../../base/registration.js';

import { contextMenuStyles } from './context-menu-styles.js';
import { WarDropdown, type WarDropdownItem } from '../dropdown/war-dropdown.js';
import { findItem } from '../dropdown/dropdown-model.js';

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
    const host = getContextMenuHost(this);
    const found: WarContextMenuItem | undefined =
      typeof item === 'string'
        ? this.visibleItems().find((i) => i.id === item)
        : item;
    if (!found) return;
    const { id } = found;
    const undo = id === '__undo' && host.undoStack;
    const leaf = !(found.disabled || found.children || found.load);
    if (!undo && leaf && !this.fire('before-select', { id }, true)) return;
    const confirms = this.confirmDestructive && found.tone === 'danger';
    if (undo || (leaf && (found.action || confirms)))
      return this.handleActivationLoad(id, (feature) =>
        feature.handleActivation(host, found, (chosen) =>
          super.activateItem(chosen),
        ),
      );
    // A plain choice needs no extra code: it works even if that fails.
    host.pending = '';
    if (found.load) return this.openSubmenu(id, true);
    return super.activateItem(found);
  }

  protected override openSubmenu(id: string, focusChild: boolean): void {
    const open = (next: string, focus: boolean) =>
      super.openSubmenu(next, focus);
    const host = getContextMenuHost(this);
    const source = host.source as readonly WarDropdownItem[];
    const item: WarContextMenuItem | undefined = findItem(source, id);
    if (!item?.load || item.children?.length) return open(id, focusChild);
    void this.handleActivationLoad(id, (feature) =>
      feature.handleSubmenu(host, item, focusChild, open),
    );
  }

  /** Runs `run` at once when the code is loaded; a failed load is an `action-error`. */
  private async handleActivationLoad(
    id: string,
    run: (feature: typeof Activation) => unknown,
  ): Promise<void> {
    const feature =
      featureModule<typeof Activation>(this, 'activation') ??
      (await loadFeature<typeof Activation>(this, 'activation'));
    if (feature) await run(feature);
    else this.fire('action-error', { id, error: 'load' });
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getContextMenuHost(this);
    super.willUpdate(changed);
    if (changed.has('open') && !this.open) host.pending = '';
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    // Ready before the first choice: an action may need the user's gesture.
    if ((changed.has('open') && this.open) || this.stagger)
      void loadFeature<typeof Activation>(this, 'activation').then((feature) =>
        feature?.handleRendered(getContextMenuHost(this)),
      );
  }

  /** A context menu has no button of its own. */
  protected override renderTrigger(): unknown {
    return super.renderTriggerSlot();
  }
}

defineWarElement('context-menu', WarContextMenu);

export { type WarContextMenuItem } from './context-menu-types.js';
