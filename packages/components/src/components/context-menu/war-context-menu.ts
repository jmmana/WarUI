import { css, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import {
  contrastRow,
  type ContextMenuContrastRow,
} from './context-menu-contrast.js';
import { WarDropdown, type WarDropdownItem } from '../dropdown/war-dropdown.js';

export interface WarContextMenuItem extends WarDropdownItem {
  /** Runs when the item is chosen, with the data of the right-clicked target. */
  action?: (context: unknown) => unknown;
  /** Reverses `action`; an Undo item is offered afterwards. */
  undo?: (context: unknown) => unknown;
  /** Loads the submenu the first time it opens. */
  load?: () => Promise<readonly WarContextMenuItem[]>;
  hidden?: boolean;
  children?: readonly WarContextMenuItem[];
}

/**
 * Menu opened by right click, long press, the context-menu key or code.
 * Put the target area in the `trigger` slot, or point `targets` at many elements.
 * Items, selection, submenus and search work as in `war-dropdown`.
 * @tag war-context-menu
 * @slot trigger - The area that owns the menu.
 * @fires {CustomEvent<{id: string}>} war-before-select - Cancel it to ignore the choice.
 * @fires {CustomEvent<{id: string, error: string}>} war-action-error - An item action threw.
 */
export class WarContextMenu extends WarDropdown {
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

  static override styles: CSSResultGroup = [
    WarDropdown.styles,
    css`
      :host {
        --war-dropdown-background: var(
          --war-context-bg,
          var(--war-color-surface)
        );
        --war-dropdown-border-color: var(
          --war-context-border,
          var(--war-color-border)
        );
        --war-popover-shadow: var(
          --war-context-shadow,
          0 0.25rem 1rem color-mix(in srgb, CanvasText 18%, transparent)
        );
        --war-dropdown-min-width: var(--war-context-min-width, 12rem);
        --war-popover-max-width: var(--war-context-max-width, 22rem);
        --war-popover-z-index: var(--war-context-z-index, 1000);
        --war-dropdown-item-height: var(--war-context-item-min-height, 2rem);
        --war-dropdown-highlight: var(
          --war-context-accent,
          var(--war-color-surface-subtle)
        );
        --_duration: var(--war-context-transition-duration, 100ms);
      }
      [part~='item'][data-active] {
        color: var(--war-context-accent-foreground, inherit);
      }
      [part~='item']:focus-visible {
        outline-color: var(
          --war-context-focus-ring-color,
          var(--war-color-focus-ring)
        );
        outline-offset: var(--war-context-focus-ring-offset, -2px);
      }
      [data-item-tone='danger'] {
        color: var(--war-context-destructive-color, var(--war-color-danger));
      }
      [aria-checked='true'] {
        background: var(--war-context-selected-bg, transparent);
      }
      [role='separator'] {
        border-block-start-color: var(
          --war-context-divider-color,
          var(--war-color-border)
        );
      }
      [part='group-label'] {
        color: var(
          --war-context-group-label-color,
          var(--war-color-on-surface-muted)
        );
      }
      :host([stagger]) li {
        animation: war-context-in 150ms both;
      }
      @keyframes war-context-in {
        from {
          opacity: 0;
          transform: translateY(0.25rem);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host([stagger]) li {
          animation: none;
        }
      }
      @media print {
        :host(:not([print-mode='default'])) [part='panel'] {
          display: none !important;
        }
      }
    `,
  ];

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

  /** The last item whose `action` ran. */
  lastCommand = '';

  private contrastWarned = false;
  private pending = '';
  private undoStack?: { item: WarContextMenuItem; context: unknown };
  private readonly loadingChildren = new Set<string>();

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

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    const point = (event: Event) => {
      const mouse = event as MouseEvent;
      const target = mouse.composedPath()[0] as Element;
      if (!this.has_('contextmenu') && !this.has_('longpress')) return;
      this.capture(target);
      // The context-menu key reports no position: open next to the target.
      this.anchorPoint =
        mouse.clientX || mouse.clientY
          ? { x: mouse.clientX, y: mouse.clientY }
          : undefined;
    };
    const own = (event: Event) => {
      const path = event.composedPath();
      if (path.some((n) => n instanceof Element && n.matches('[part="panel"]')))
        return;
      if (!this.has_('contextmenu') && !this.has_('longpress')) return;
      point(event);
      // A primary click on the target area dismisses an open menu.
      if (
        this.open &&
        event.type === 'pointerdown' &&
        (event as PointerEvent).button === 0
      )
        void this.hide('outside');
    };
    const key = (event: Event) => {
      const { key: name, shiftKey } = event as KeyboardEvent;
      if (name === 'ContextMenu' || (shiftKey && name === 'F10'))
        this.anchorPoint = undefined;
    };
    const delegated = (event: Event) => {
      if (!this.targets || this.disabled) return;
      const target = (event.composedPath()[0] as Element).closest?.(
        this.targets,
      );
      if (!target) return;
      event.preventDefault();
      point(event);
      void this.hide('group').then(async () => {
        this.anchor = target;
        await this.show('contextmenu');
      });
    };
    const warn = () => {
      const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
        .process?.env;
      const dev = env?.NODE_ENV !== 'production';
      if (!dev || this.contrastWarned) return;
      const failing = this.contrastReport().filter((row) => !row.pass);
      if (!failing.length) return;
      this.contrastWarned = true;
      console.warn(
        `war-context-menu: contrast below WCAG AA: ${failing
          .map((row) => `${row.name} ${row.ratio}:1 (needs ${row.required}:1)`)
          .join('; ')}`,
      );
    };
    this.addEventListener('war-after-open', warn);
    this.disposables.add(() =>
      this.removeEventListener('war-after-open', warn),
    );
    this.addEventListener('contextmenu', own, true);
    this.addEventListener('pointerdown', own, true);
    this.addEventListener('keydown', key, true);
    doc.addEventListener('contextmenu', delegated);
    this.disposables.add(() => {
      this.removeEventListener('contextmenu', own, true);
      this.removeEventListener('pointerdown', own, true);
      this.removeEventListener('keydown', key, true);
      doc.removeEventListener('contextmenu', delegated);
    });
  }

  private has_(trigger: string): boolean {
    return this.trigger.split(/[\s|]+/).includes(trigger);
  }

  private capture(target: Element, data?: unknown): void {
    this.contextData = data ?? {
      ...target.closest<HTMLElement>('[data-context]')?.dataset,
    };
    if (this.contextItems) this.items = this.contextItems(this.contextData);
  }

  /**
   * Contrast of the labels, hints, borders and dividers as rendered now. Needs the panel to be
   * rendered; text needs 4.5:1 and non-text needs 3:1 (WCAG 1.4.3 and 1.4.11).
   */
  contrastReport(): ContextMenuContrastRow[] {
    const root = this.shadowRoot;
    const panel = root?.querySelector<HTMLElement>('[part="panel"]');
    if (!panel) return [];
    const style = (node: Element | null | undefined) =>
      node ? getComputedStyle(node) : undefined;
    const surface = style(panel)?.backgroundColor ?? '';
    const page =
      style(this.ownerDocument.body)?.backgroundColor ?? ['rg', 'b(255,255,255)'].join('');
    const rows: (ContextMenuContrastRow | undefined)[] = [];
    const item = root?.querySelector('[part~="item"]');
    rows.push(
      contrastRow(
        'item label on surface',
        style(item)?.color ?? '',
        surface,
        4.5,
      ),
    );
    const hint = root?.querySelector('[part="shortcut"]');
    if (hint)
      rows.push(
        contrastRow(
          'shortcut hint on surface',
          style(hint)?.color ?? '',
          surface,
          4.5,
        ),
      );
    const group = root?.querySelector('[part="group-label"]');
    if (group)
      rows.push(
        contrastRow(
          'group label on surface',
          style(group)?.color ?? '',
          surface,
          4.5,
        ),
      );
    const danger = root?.querySelector('[data-item-tone="danger"]');
    if (danger)
      rows.push(
        contrastRow(
          'destructive item on surface',
          style(danger)?.color ?? '',
          surface,
          4.5,
        ),
      );
    rows.push(
      contrastRow(
        'border on page',
        style(panel)?.borderTopColor ?? '',
        page,
        3,
      ),
    );
    const divider = root?.querySelector('[role="separator"]');
    if (divider)
      rows.push(
        contrastRow(
          'divider on surface',
          style(divider)?.borderTopColor ?? '',
          surface,
          3,
        ),
      );
    return rows.filter((row): row is ContextMenuContrastRow => !!row);
  }

  /** Opens at viewport coordinates with optional data for the actions. */
  async openAt(x: number, y: number, data?: unknown): Promise<boolean> {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      console.warn(`war-context-menu: invalid coordinates ${x}, ${y}`);
      return false;
    }
    if (data !== undefined) {
      this.contextData = data;
      if (this.contextItems) this.items = this.contextItems(data);
    }
    this.anchorPoint = { x, y };
    const open = await this.show('api');
    await this.reposition();
    return open;
  }

  /** Opens next to an element. */
  openForElement(element: Element): Promise<boolean> {
    this.capture(element);
    this.anchorPoint = undefined;
    this.anchor = element;
    return this.show('api');
  }

  /** Problems that would leave an item without a usable name or identity. */
  validate(): string[] {
    const problems: string[] = [];
    const seen = new Set<string>();
    const walk = (items: readonly unknown[]) => {
      for (const raw of items) {
        const item = raw as WarContextMenuItem | null;
        if (!item || typeof item !== 'object' || !item.id) {
          problems.push('item without an id was ignored');
          continue;
        }
        if (seen.has(item.id)) problems.push(`duplicate id "${item.id}"`);
        seen.add(item.id);
        if (item.type !== 'separator' && !item.label)
          problems.push(`item "${item.id}" has no label`);
        if (item.children) walk(item.children);
      }
    };
    walk(this.items ?? []);
    return problems;
  }

  override visibleItems(items?: readonly WarDropdownItem[]): WarDropdownItem[] {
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
    if (this.undoStack && !items)
      list.push({
        id: '__undo',
        label: this.undoLabel || `↶ ${this.undoStack.item.label}`,
      });
    return [...extra, ...list];
  }

  override async activateItem(item: WarDropdownItem | string): Promise<void> {
    const id = typeof item === 'string' ? item : item.id;
    if (id === '__undo' && this.undoStack) {
      const { item: done, context } = this.undoStack;
      this.undoStack = undefined;
      await this.run(done, done.undo, context);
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
        this.pending !== id
      ) {
        this.pending = id;
        this.warn(this.confirmLabel || `${found.label}? ↵`);
        return;
      }
    }
    this.pending = '';
    if (found.load) {
      this.openSubmenu(found.id, true);
      return;
    }
    await super.activateItem(found);
    if (found.disabled || found.children) return;
    if (found.action) {
      this.lastCommand = found.id;
      if (await this.run(found, found.action, this.contextData))
        if (found.undo)
          this.undoStack = { item: found, context: this.contextData };
    }
  }

  private async run(
    item: WarContextMenuItem,
    action: ((context: unknown) => unknown) | undefined,
    context: unknown,
  ): Promise<boolean> {
    try {
      await action?.(context);
      return true;
    } catch (error) {
      this.fire('action-error', { id: item.id, error: String(error) });
      return false;
    }
  }

  protected override openSubmenu(id: string, focusChild: boolean): void {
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
      if (this.loadingChildren.has(id)) return;
      this.loadingChildren.add(id);
      item.children = [{ id: `${id}-loading`, label: '…', disabled: true }];
      void item
        .load()
        .catch((error: unknown) => {
          this.fire('action-error', { id, error: String(error) });
          return [];
        })
        .then((children) => {
          item.children = children;
          this.loadingChildren.delete(id);
          this.requestUpdate();
          if (focusChild) super.openSubmenu(id, true);
        });
    }
    super.openSubmenu(id, focusChild);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (changed.has('open') && !this.open) this.pending = '';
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
