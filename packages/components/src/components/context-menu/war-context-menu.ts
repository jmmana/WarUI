import { type CSSResultGroup, type PropertyValues } from 'lit';
import { defineFeatures } from '../../base/features.js';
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
    host.bindContrastWarning();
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
    const id = typeof item === 'string' ? item : item.id;
    if (id === '__undo' && host.undoStack) {
      const { item: done, context } = host.undoStack;
      host.undoStack = undefined;
      await host.run(done, done.undo, context);
      void this.hide('select');
      return;
    }
    const found: WarContextMenuItem | undefined =
      typeof item === 'string'
        ? this.visibleItems().find((i) => i.id === id)
        : item;
    if (!found) return;
    if (!found.disabled && !found.children && !found.load) {
      if (!this.fire('before-select', { id }, true)) return;
      if (
        this.confirmDestructive &&
        found.tone === 'danger' &&
        host.pending !== id
      ) {
        host.pending = id;
        this.warn(this.confirmLabel || `${found.label}? ↵`);
        return;
      }
    }
    host.pending = '';
    if (found.load) {
      this.openSubmenu(found.id, true);
      return;
    }
    await super.activateItem(found);
    if (found.disabled || found.children) return;
    if (found.action) {
      this.lastCommand = found.id;
      if (await host.run(found, found.action, this.contextData))
        if (found.undo)
          host.undoStack = { item: found, context: this.contextData };
    }
  }

  protected override openSubmenu(id: string, focusChild: boolean): void {
    const host = getContextMenuHost(this);
    const find = (
      items: readonly WarContextMenuItem[],
    ): WarContextMenuItem | undefined => {
      for (const item of items) {
        if (item.id === id) return item;
        const child = item.children && find(item.children);
        if (child) return child;
      }
      return undefined;
    };
    const item = find(this.source);
    if (item?.load && !item.children?.length) {
      if (host.loadingChildren.has(id)) return;
      host.loadingChildren.add(id);
      item.children = [{ id: `${id}-loading`, label: '…', disabled: true }];
      void item
        .load()
        .catch((error: unknown) => {
          this.fire('action-error', { id, error: String(error) });
          return [];
        })
        .then((children) => {
          item.children = children;
          host.loadingChildren.delete(id);
          this.requestUpdate();
          if (focusChild) super.openSubmenu(id, true);
        });
    }
    super.openSubmenu(id, focusChild);
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getContextMenuHost(this);
    super.willUpdate(changed);
    if (changed.has('open') && !this.open) host.pending = '';
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.stagger)
      this.renderRoot.querySelectorAll('li').forEach((row, index) => {
        row.style.animationDelay = `${index * this.stagger}ms`;
      });
  }

  /** A context menu has no button of its own. */
  protected override renderTrigger(): unknown {
    return super.renderTriggerSlot();
  }
}

defineWarElement('context-menu', WarContextMenu);

export { type WarContextMenuItem } from './context-menu-types.js';
