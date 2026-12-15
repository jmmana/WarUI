/** TREE-A13-F12: configurable toolbar. */
/**
 * Configurable toolbar of war-tree-grid (A13-F12). Built-in items (quick
 * filter, expand/collapse all, density, export) and custom items are bound to
 * the command registry; narrow toolbars move trailing items into a More menu.
 */
import {
  css,
  html,
  nothing,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { devWarn } from '../../../base/dev-warn.js';
import { treeShortcutAria } from '../tree-commands.js';
import type { WarTreeGrid } from '../war-tree-grid.js';

export interface ToolbarItem {
  id: string;
  type?: 'button' | 'toggle' | 'search' | 'custom';
  label?: string;
  icon?: string;
  command?: string;
  pressed?: (api: WarTreeGrid['api']) => boolean;
  render?: (api: WarTreeGrid['api']) => TemplateResult | HTMLElement | string;
}

export interface ToolbarConfig {
  items?: readonly (ToolbarItem | string)[];
  position?: 'top' | 'bottom';
  overflow?: 'menu' | 'none' | { maxVisible?: number };
  ariaLabel?: string;
}

export interface TreeToolbarProps {
  toolbar?: boolean | ToolbarConfig;
  toolbarRender?: (api: WarTreeGrid['api']) => TemplateResult | HTMLElement;
}

export const TREE_TOOLBAR_BUILTINS = [
  'quickFilter',
  'expandAll',
  'collapseAll',
  'density',
  'export',
] as const;

export class TreeToolbar {
  private moreOpen = false;
  private visible = Infinity;
  private focusIndex = 0;
  private offs: (() => void)[] = [];
  private measuring = false;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): TreeToolbarProps {
    return this.grid;
  }
  private get config(): ToolbarConfig | undefined {
    const t = this.g.toolbar;
    if (!t) return undefined;
    return typeof t === 'object' ? t : {};
  }
  get position(): 'top' | 'bottom' {
    return this.config?.position ?? 'top';
  }

  items(): ToolbarItem[] {
    const cfg = this.config;
    if (!cfg) return [];
    const list = [
      ...(cfg.items ?? [...TREE_TOOLBAR_BUILTINS]),
      ...this.grid.pluginHost.toolbarItems,
    ];
    const out: ToolbarItem[] = [];
    for (const it of list) {
      const item = typeof it === 'string' ? this.builtIn(it) : it;
      if (!item) {
        devWarn(
          'war-tree-grid',
          `unknown toolbar item "${typeof it === 'string' ? it : it.id}"`,
          true,
        );
        continue;
      }
      if (item.command && !this.grid.commandRegistry.get(item.command)) {
        devWarn(
          'war-tree-grid',
          `toolbar item "${item.id}" is hidden: command "${item.command}" is missing`,
          true,
        );
        continue;
      }
      out.push(item);
    }
    return out;
  }
  private builtIn(id: string): ToolbarItem | undefined {
    switch (id) {
      case 'quickFilter':
        return {
          id,
          type: 'search',
          label: 'Quick filter',
          command: 'tree.quickFilter',
        };
      case 'expandAll':
        return { id, label: 'Expand all', command: 'tree.expandAll' };
      case 'collapseAll':
        return { id, label: 'Collapse all', command: 'tree.collapseAll' };
      case 'density':
        return {
          id,
          type: 'toggle',
          label: 'Density',
          command: 'tree.density',
          pressed: () =>
            !!this.grid.intl.density() &&
            this.grid.intl.density() !== 'compact',
        };
      case 'export':
        return { id, label: 'Export', command: 'tree.export' };
      default:
        return undefined;
    }
  }

  sync(changed: PropertyValues): void {
    if (changed.has('toolbar')) {
      this.visible = Infinity;
      this.moreOpen = false;
    }
  }
  afterUpdate(): void {
    const cfg = this.config;
    if (!cfg || cfg.overflow === 'none') return;
    const bar = this.bar();
    if (!bar) return;
    const fixed =
      typeof cfg.overflow === 'object' ? cfg.overflow.maxVisible : undefined;
    const total = this.items().length;
    if (fixed !== undefined) {
      if (this.visible !== fixed) {
        this.visible = fixed;
        this.grid.requestUpdate();
      }
      return;
    }
    if (this.measuring || !bar.clientWidth) return;
    this.measuring = true;
    let used = 0;
    let fit = 0;
    const kids = [...bar.querySelectorAll<HTMLElement>('[data-tb-item]')];
    const more = 48;
    for (const k of kids) {
      used += k.offsetWidth;
      if (used + more > bar.clientWidth && fit < total) break;
      fit++;
    }
    const next = fit >= total ? Infinity : Math.max(1, fit);
    this.measuring = false;
    if (next !== this.visible && kids.length) {
      this.visible = next;
      this.grid.requestUpdate();
    }
  }
  dispose(): void {
    for (const off of this.offs) off();
    this.offs = [];
  }
  private bar(): HTMLElement | null {
    return this.grid.renderRoot?.querySelector<HTMLElement>('.toolbar') ?? null;
  }
  private buttons(): HTMLElement[] {
    const bar = this.bar();
    return bar ? [...bar.querySelectorAll<HTMLElement>('[data-tb-focus]')] : [];
  }

  private run(item: ToolbarItem): void {
    if (!item.command) return;
    void this.grid.commandRegistry
      .execute(item.command, {})
      .catch(() => undefined);
    this.moreOpen = false;
    this.grid.requestUpdate();
  }
  private shortcutAria(item: ToolbarItem): string | undefined {
    const sc = item.command
      ? this.grid.commandRegistry.get(item.command)?.shortcut
      : undefined;
    return sc ? treeShortcutAria(sc) : undefined;
  }
  private enabled(item: ToolbarItem): boolean {
    return !item.command || this.grid.commandRegistry.canExecute(item.command);
  }

  private onKey = (event: KeyboardEvent): void => {
    const list = this.buttons();
    if (!list.length) return;
    const at = list.indexOf(event.target as HTMLElement);
    let to = -1;
    const rtl = this.grid.layoutDirection === 'rtl';
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight'))
      to = (at + 1) % list.length;
    else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft'))
      to = (at - 1 + list.length) % list.length;
    else if (event.key === 'Home') to = 0;
    else if (event.key === 'End') to = list.length - 1;
    else if (event.key === 'Escape' && this.moreOpen) {
      this.moreOpen = false;
      this.grid.requestUpdate();
      void this.grid.updateComplete.then(() =>
        this.grid.renderRoot?.querySelector<HTMLElement>('.tb-more')?.focus(),
      );
      event.preventDefault();
      return;
    } else return;
    event.preventDefault();
    this.focusIndex = to;
    list[to]?.focus();
    this.grid.requestUpdate();
  };

  private renderItem(
    item: ToolbarItem,
    inMenu: boolean,
    index: number,
  ): TemplateResult {
    const api = this.grid.api;
    const off = !this.enabled(item);
    const tab = inMenu ? '-1' : index === this.focusIndex ? '0' : '-1';
    if (item.render) {
      const out = item.render(api);
      return html`<span class="tb-custom" data-tb-item=${item.id}
        >${out}</span
      >`;
    }
    if (item.type === 'search') {
      return html`<input
        class="tb-search"
        type="search"
        data-tb-item=${item.id}
        data-tb-focus
        tabindex=${tab}
        aria-label=${item.label ?? 'Search'}
        .value=${this.grid.quickSearch ?? ''}
        @input=${(e: Event) => {
          this.grid.quickSearch = (e.target as HTMLInputElement).value;
        }}
      />`;
    }
    const toggle = item.type === 'toggle';
    return html`<button
      type="button"
      class="tb-btn"
      data-tb-item=${item.id}
      data-tb-focus
      role=${inMenu ? 'menuitem' : nothing}
      tabindex=${tab}
      aria-disabled=${off ? 'true' : nothing}
      aria-keyshortcuts=${this.shortcutAria(item) ?? nothing}
      aria-pressed=${toggle ? String(item.pressed?.(api) ?? false) : nothing}
      @click=${() => {
        if (!off) this.run(item);
      }}
    >
      ${item.icon ? html`<span aria-hidden="true">${item.icon}</span>` : nothing}${item.label ?? item.id}
    </button>`;
  }

  render(position: 'top' | 'bottom'): TemplateResult | typeof nothing {
    if (!this.config || this.position !== position) return nothing;
    if (this.g.toolbarRender) {
      return html`<div class="toolbar toolbar-custom">
        ${this.g.toolbarRender(this.grid.api)}
      </div>`;
    }
    const items = this.items();
    if (!items.length) return nothing;
    const shown = Math.min(this.visible, items.length);
    const head = items.slice(0, shown);
    const rest = items.slice(shown);
    return html`<div
      class="toolbar"
      role="toolbar"
      aria-label=${this.config.ariaLabel ?? 'Tree grid toolbar'}
      aria-orientation="horizontal"
      @keydown=${this.onKey}
    >
      ${head.map((it, i) => this.renderItem(it, false, i))}
      ${
        rest.length
          ? html`<button
                type="button"
                class="tb-more"
                data-tb-focus
                tabindex=${head.length === this.focusIndex ? '0' : '-1'}
                aria-haspopup="menu"
                aria-expanded=${String(this.moreOpen)}
                @click=${() => {
                  this.moreOpen = !this.moreOpen;
                  this.grid.requestUpdate();
                }}
              >
                More
              </button>
              ${
                this.moreOpen
                  ? html`<div class="tb-menu" role="menu">
                      ${rest.map((it, i) => this.renderItem(it, true, head.length + 1 + i))}
                    </div>`
                  : nothing
              }`
          : nothing
      }
    </div>`;
  }
}

const instances = new WeakMap<WarTreeGrid, TreeToolbar>();

export function get(host: WarTreeGrid): TreeToolbar {
  let toolbar = instances.get(host);
  if (!toolbar) {
    toolbar = new TreeToolbar(host);
    instances.set(host, toolbar);
  }
  return toolbar;
}

export function render(host: WarTreeGrid, position: 'top' | 'bottom') {
  return get(host).render(position);
}

export const styles = css`
    .toolbar {
      display: flex;
      flex-wrap: nowrap;
      gap: 0.25rem;
      align-items: center;
      padding: 0.25rem;
      position: relative;
      overflow: hidden;
      border-block-end: 1px solid var(--_border);
    }
    .tb-btn,
    .tb-more {
      min-block-size: 24px;
      background: transparent;
      border: 1px solid var(--_border);
      color: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    .tb-btn[aria-pressed='true'] {
      outline: 2px solid var(--_focus, currentColor);
    }
    .tb-btn[aria-disabled='true'] {
      opacity: 0.5;
      cursor: default;
    }
    .tb-menu {
      position: absolute;
      inset-inline-end: 0;
      inset-block-start: 100%;
      z-index: 15;
      display: grid;
      padding: 0.25rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
    }
`;
