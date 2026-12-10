/** Lazy part of `war-bar-chart`: toolbar, context menu and tool shortcuts. */
import { html, nothing, type TemplateResult } from 'lit';
import { physicalSide } from './bar-chart-i18n.js';
import type {
  WarBarChartContextMenu,
  WarBarChartExportFormat,
  WarBarChartMenuItem,
  WarBarChartMenuTarget,
  WarBarChartTool,
  WarBarChartToolbar,
  WarBarChartToolItem,
  WarBarChartToolState,
} from './bar-chart-toolbar-types.js';
import type {
  WarBarChartExport,
  WarBarChartViewport,
} from './bar-chart-types.js';

export interface ToolbarHost extends HTMLElement {
  /** True when the reading direction is right to left. */
  readonly inlineReversed?: boolean;
  toolbar: boolean | WarBarChartToolbar | undefined;
  contextMenu: boolean | WarBarChartContextMenu | undefined;
  toolState: Record<string, WarBarChartToolState>;
  interactionMode: 'zoomSelect' | 'pan' | undefined;
  showDataTable: boolean;
  exportOptions: WarBarChartExport | undefined;
  locale: string | undefined;
  messages?: Record<string, unknown>;
  readonly renderRoot: HTMLElement | DocumentFragment;
  readonly updateComplete: Promise<unknown>;
  readonly plotDirection: 'vertical' | 'horizontal';
  readonly zoomInfo: { view: WarBarChartViewport; total: number; min: number };
  zoomBy(factor: number): void;
  resetView(scope?: string[]): string[];
  viewChanged(scope?: string[]): boolean;
  setOrientation(value: 'vertical' | 'horizontal'): void;
  toggleDataTable(force?: boolean): void;
  toggleFullscreen(): Promise<boolean>;
  setInteractionMode(mode: 'zoomSelect' | 'pan' | undefined): void;
  exportChart(format: WarBarChartExportFormat): Promise<boolean>;
  requestUpdate(): void;
  emit(name: string, detail: unknown, options?: CustomEventInit): boolean;
  describeBar(id: string): WarBarChartMenuTarget | undefined;
}

type Source = 'toolbar' | 'contextMenu' | 'shortcut' | 'api';

const defaults: (WarBarChartTool | 'separator')[] = [
  'zoomIn',
  'zoomOut',
  'reset',
  'export',
  'orientation',
  'dataTable',
];

const glyphs: Record<string, string> = {
  zoomIn: '+',
  zoomOut: '−',
  zoomSelect: '⬚',
  pan: '✥',
  reset: '⟲',
  export: '⤓',
  orientation: '⇄',
  dataTable: '▦',
  fullscreen: '⛶',
  more: '⋯',
};

const english = {
  toolbar: 'Chart tools',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomSelect: 'Select area to zoom',
  pan: 'Pan',
  reset: 'Reset view',
  export: 'Export',
  orientationH: 'Show as horizontal bars',
  orientationV: 'Show as columns',
  dataTable: 'Show data table',
  hideTable: 'Hide data table',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit fullscreen',
  more: 'More tools',
  menu: 'Chart menu',
  shortcuts: 'Keyboard shortcuts',
};
type Words = Record<keyof typeof english, string>;
const dictionaries: Record<string, Words> = {
  en: english,
  es: {
    toolbar: 'Herramientas del gráfico',
    zoomIn: 'Ampliar',
    zoomOut: 'Reducir',
    zoomSelect: 'Seleccionar zona para ampliar',
    pan: 'Desplazar',
    reset: 'Restablecer vista',
    export: 'Exportar',
    orientationH: 'Ver como barras horizontales',
    orientationV: 'Ver como columnas',
    dataTable: 'Ver tabla de datos',
    hideTable: 'Ocultar tabla de datos',
    fullscreen: 'Pantalla completa',
    exitFullscreen: 'Salir de pantalla completa',
    more: 'Más herramientas',
    menu: 'Menú del gráfico',
    shortcuts: 'Atajos de teclado',
  },
};

const keys: Record<string, string> = {
  zoomIn: '+',
  zoomOut: '-',
  reset: '0',
  export: 'e',
  orientation: 'o',
  dataTable: 't',
  fullscreen: 'f',
};

interface Menu {
  x: number;
  y: number;
  items: WarBarChartMenuItem[];
  title: string;
  target: WarBarChartMenuTarget;
  open?: string;
  from: 'context' | 'tool';
}

export class ToolbarController {
  private menu?: Menu;
  private press?: ReturnType<typeof setTimeout>;
  private focus = 0;
  private help = false;
  private opener?: HTMLElement;

  constructor(private host: ToolbarHost) {
    host.addEventListener('contextmenu', this.onContextMenu);
    host.addEventListener('keydown', this.onKey);
    host.addEventListener('pointerdown', this.onPointerDown);
    host.addEventListener('pointerup', this.cancelPress);
    host.addEventListener('pointermove', this.cancelPress);
  }

  private get options(): WarBarChartToolbar {
    return typeof this.host.toolbar === 'object' ? this.host.toolbar : {};
  }

  private word(key: keyof Words): string {
    const language = (this.host.locale ?? 'en').split('-')[0]!;
    const scoped = this.host.messages?.[`export.${key}`];
    return (
      this.options.labels?.[key] ??
      (typeof scoped === 'string' ? scoped : undefined) ??
      (dictionaries[language] ?? english)[key] ??
      english[key]
    );
  }

  private label(item: WarBarChartToolItem): string {
    if (item.label) return item.label;
    const { id } = item;
    if (id === 'orientation')
      return this.word(
        this.host.plotDirection === 'vertical'
          ? 'orientationH'
          : 'orientationV',
      );
    if (id === 'dataTable' && this.host.showDataTable)
      return this.word('hideTable');
    if (id === 'fullscreen' && this.fullscreen)
      return this.word('exitFullscreen');
    return this.options.labels?.[id] ?? this.word(id as keyof Words) ?? id;
  }

  private get fullscreen(): boolean {
    return (
      document.fullscreenElement === this.host ||
      this.host.hasAttribute('data-fullscreen')
    );
  }

  /** Items in order, with programmatic state applied. */
  private items(): (WarBarChartToolItem | 'separator')[] {
    return (this.options.items ?? defaults)
      .map((item) =>
        item === 'separator'
          ? item
          : {
              ...(typeof item === 'string' ? { id: item } : item),
              ...this.host.toolState[typeof item === 'string' ? item : item.id],
            },
      )
      .filter((item) => item === 'separator' || !item.hidden);
  }

  private disabled(item: WarBarChartToolItem): boolean {
    if (item.disabled) return true;
    const { view, total, min } = this.host.zoomInfo;
    const span = view.end - view.start;
    if (item.id === 'zoomIn') return span <= min;
    if (item.id === 'zoomOut' || item.id === 'pan') return span >= total;
    if (item.id === 'reset')
      return !this.host.viewChanged(this.options.reset?.scope);
    return false;
  }

  private pressed(id: string): boolean | undefined {
    if (id === 'zoomSelect' || id === 'pan')
      return this.host.interactionMode === id;
    if (id === 'dataTable') return this.host.showDataTable;
    if (id === 'fullscreen') return this.fullscreen;
    return undefined;
  }

  /** Disabled and pressed state of every tool, for external toolbars. */
  state(): Record<string, { disabled: boolean; pressed?: boolean }> {
    return Object.fromEntries(
      [...defaults, 'zoomSelect', 'pan', 'fullscreen']
        .filter((id) => id !== 'separator')
        .map((id) => {
          const item = {
            id,
            ...this.host.toolState[id],
          };
          return [
            id,
            { disabled: this.disabled(item), pressed: this.pressed(id) },
          ];
        }),
    );
  }

  /** Runs a tool through the cancellable `before-toolbar-action` event. */
  async run(
    id: string,
    source: Source = 'api',
    format?: WarBarChartExportFormat,
  ): Promise<boolean> {
    const state = this.host.toolState[id];
    if (state?.disabled) return false;
    const waits: Promise<boolean>[] = [];
    const detail = {
      id,
      source,
      options: { ...this.options.export, format },
      /** Gate the action on a promise, such as a confirm dialog. */
      waitUntil: (allowed: Promise<boolean>) => waits.push(allowed),
    };
    if (
      !this.host.emit('before-toolbar-action', detail, { cancelable: true }) ||
      (await Promise.all(waits)).includes(false)
    )
      return false;
    const host = this.host;
    const step = this.options.zoom?.step ?? 0.8;
    if (id === 'zoomIn') host.zoomBy(step);
    else if (id === 'zoomOut') host.zoomBy(1 / step);
    else if (id === 'zoomSelect' || id === 'pan')
      host.setInteractionMode(host.interactionMode === id ? undefined : id);
    else if (id === 'reset') host.resetView(this.options.reset?.scope);
    else if (id === 'orientation')
      host.setOrientation(
        host.plotDirection === 'vertical' ? 'horizontal' : 'vertical',
      );
    else if (id === 'dataTable') host.toggleDataTable();
    else if (id === 'fullscreen') await host.toggleFullscreen();
    else if (id === 'export')
      await this.exportAs(
        detail.options.format ?? this.formats[0]!,
        detail.options,
      );
    host.emit('toolbar-action', { id, source });
    return true;
  }

  private get formats(): WarBarChartExportFormat[] {
    return this.options.export?.formats ?? ['png', 'svg', 'csv', 'json'];
  }

  private async exportAs(
    format: WarBarChartExportFormat,
    options: NonNullable<WarBarChartToolbar['export']>,
  ): Promise<void> {
    const own = this.host.exportOptions;
    const { fileName, scale, background, dataScope, csvDelimiter } = options;
    this.host.exportOptions = Object.fromEntries(
      Object.entries({
        ...own,
        fileName: fileName ?? own?.fileName,
        scale: scale ?? own?.scale,
        background: background ?? own?.background,
        scope: dataScope ?? own?.scope,
        delimiter: csvDelimiter ?? own?.delimiter,
        valueFormatter: options.valueFormatter ?? own?.valueFormatter,
      }).filter(([, value]) => value !== undefined),
    );
    try {
      await this.host.exportChart(format);
    } finally {
      this.host.exportOptions = own;
    }
  }

  private click(item: WarBarChartToolItem, event: Event): void {
    if (item.run) return item.run();
    if (item.id === 'export' && this.formats.length > 1) {
      const node = event.currentTarget as HTMLElement;
      this.open(
        {
          x: node.offsetLeft,
          y: node.offsetTop + node.offsetHeight,
          title: this.word('export'),
          target: { type: 'background' },
          items: this.formats.map((format) => ({
            id: format,
            label: format.toUpperCase(),
            action: () => void this.run('export', 'toolbar', format),
          })),
          from: 'tool',
        },
        node,
      );
    } else void this.run(item.id, 'toolbar');
  }

  private button(item: WarBarChartToolItem, index: number): TemplateResult {
    const options = this.options;
    const label = this.label(item);
    const tip = options.tooltip?.enabled !== false;
    return html`<button
      type="button"
      part="tool"
      class="tool"
      data-tool=${item.id}
      tabindex=${index === this.focus ? 0 : -1}
      aria-label=${label}
      aria-pressed=${this.pressed(item.id) ?? nothing}
      data-tip=${tip ? label : nothing}
      ?disabled=${this.disabled(item)}
      @focus=${() => (this.focus = index)}
      @click=${(event: Event) => this.click(item, event)}
    >
      <span aria-hidden="true"
        >${
          options.iconRenderer?.(item.id) ??
          options.icons?.[item.id] ??
          glyphs[item.id] ??
          '•'
        }</span
      >
      ${options.showLabels ? html`<span>${label}</span>` : nothing}
      ${
        item.badge === undefined
          ? nothing
          : html`<span class="badge">${item.badge}</span>`
      }
    </button>`;
  }

  private rove(event: KeyboardEvent): void {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      event.key
    ];
    if (!step && event.key !== 'Home' && event.key !== 'End') return;
    const bar = event.currentTarget as HTMLElement;
    const all = [
      ...bar.querySelectorAll<HTMLElement>(
        'button:not([disabled]), select, input',
      ),
    ];
    const at = all.indexOf(event.target as HTMLElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? all.length - 1
          : (at + step! + all.length) % all.length;
    event.preventDefault();
    event.stopPropagation();
    all[next]?.focus();
  }

  /** The toolbar for a chart of this width. */
  render(width: number) {
    const options = this.options;
    if (!this.host.toolbar || options.visible === false) return nothing;
    let items = this.items();
    if (!items.some((item) => item !== 'separator')) return nothing;
    let more: WarBarChartToolItem[] = [];
    if (options.overflow) {
      const keep =
        typeof options.overflow === 'object'
          ? (options.overflow.alwaysShow ?? [])
          : [];
      const tools = items.filter(
        (item): item is WarBarChartToolItem => item !== 'separator',
      );
      const room = Math.floor(width / (options.showLabels ? 130 : 36));
      if (tools.length > room) {
        const drop = tools
          .map((item, i) => ({ item, rank: item.priority ?? -i }))
          .filter(({ item }) => !keep.includes(item.id))
          .sort((a, b) => a.rank - b.rank)
          .slice(0, tools.length - Math.max(0, room - 1))
          .map(({ item }) => item);
        more = tools.filter((item) => drop.includes(item));
        items = items.filter(
          (item) => item === 'separator' || !drop.includes(item),
        );
      }
    }
    const side =
      physicalSide(options.position, this.host.inlineReversed === true) ??
      'top';
    let index = 0;
    return html`<div
      part="toolbar"
      role="toolbar"
      aria-label=${this.word('toolbar')}
      aria-orientation=${side === 'left' || side === 'right' ? 'vertical' : 'horizontal'}
      class="war-toolbar ${side} ${options.align ?? 'end'} ${
        options.variant ?? 'outlined'
      } ${options.overlay ? 'overlay' : ''}"
      style="--war-tip-delay:${options.tooltip?.delay ?? 400}ms"
      @keydown=${(event: KeyboardEvent) => this.rove(event)}
    >
      <slot name="toolbar-start"></slot>
      ${items.map((item) => {
        if (item === 'separator')
          return html`<span class="separator" role="separator"></span>`;
        if (item.type === 'custom')
          return html`<span class="custom">${item.render?.()}</span>`;
        return this.button(item, index++);
      })}
      ${
        more.length
          ? html`<button
              type="button"
              part="tool"
              class="tool"
              data-tool="more"
              aria-haspopup="menu"
              aria-label=${this.word('more')}
              tabindex=${index === this.focus ? 0 : -1}
              @click=${(event: Event) => {
                const node = event.currentTarget as HTMLElement;
                this.open(
                  {
                    x: node.offsetLeft,
                    y: node.offsetTop + node.offsetHeight,
                    title: this.word('more'),
                    target: { type: 'background' },
                    items: more.map((item) => ({
                      id: item.id,
                      label: this.label(item),
                      disabled: this.disabled(item),
                      action: () => void this.run(item.id, 'toolbar'),
                    })),
                    from: 'tool',
                  },
                  node,
                );
              }}
            >
              <span aria-hidden="true">${glyphs.more}</span>
            </button>`
          : nothing
      }
      <slot name="toolbar-end"></slot>
    </div>`;
  }

  private defaultItems(target: WarBarChartMenuTarget): WarBarChartMenuItem[] {
    const entry = (id: string, label: string): WarBarChartMenuItem => ({
      id,
      label,
      disabled: this.disabled({ id, ...this.host.toolState[id] }),
      action: () => void this.run(id, 'contextMenu'),
    });
    return [
      entry('reset', this.word('reset')),
      entry('orientation', this.label({ id: 'orientation' })),
      {
        ...entry('dataTable', this.word('dataTable')),
        checked: this.host.showDataTable,
      },
      {
        id: 'export',
        label: this.word('export'),
        disabled: this.host.toolState.export?.disabled,
        children: this.formats.map((format) => ({
          id: format,
          label: format.toUpperCase(),
          action: () => void this.run('export', 'contextMenu', format),
        })),
      },
      ...(target.type === 'bar'
        ? [
            {
              id: 'copy-value',
              label: `Copy ${target.value}`,
              action: () =>
                void navigator.clipboard?.writeText(String(target.value)),
            },
          ]
        : []),
    ];
  }

  private open(menu: Menu, opener?: HTMLElement): void {
    this.menu = menu;
    this.opener = opener;
    this.host.requestUpdate();
    document.addEventListener('pointerdown', this.outside, true);
    this.host.emit('context-menu-open', { target: menu.target });
    void this.host.updateComplete.then(() =>
      this.host.renderRoot
        .querySelector<HTMLElement>('.war-menu [role^=menuitem]')
        ?.focus(),
    );
  }

  private readonly outside = (event: Event): void => {
    const inside = event
      .composedPath()
      .some((node) => (node as Element).classList?.contains('war-menu'));
    if (!inside) this.close(false);
  };

  close(refocus = true): void {
    if (!this.menu && !this.help) return;
    this.menu = undefined;
    this.help = false;
    document.removeEventListener('pointerdown', this.outside, true);
    this.host.requestUpdate();
    this.host.emit('context-menu-close', {});
    if (refocus) this.opener?.focus();
  }

  private targetOf(path: EventTarget[]): WarBarChartMenuTarget {
    for (const node of path) {
      const element = node as Element;
      if (element === this.host) break;
      const part = element.getAttribute?.('part') ?? '';
      if (part.split(' ').includes('bar'))
        return (
          this.host.describeBar(element.getAttribute('data-id') ?? '') ?? {
            type: 'background',
          }
        );
      if (part === 'tick') return { type: 'axis' };
      if (part.includes('legend')) return { type: 'legend' };
    }
    return { type: 'background' };
  }

  private context(x: number, y: number, path: EventTarget[]): boolean {
    const options = this.host.contextMenu;
    if (!options || (options !== true && options.enabled === false))
      return false;
    const target = this.targetOf(path);
    const custom = options === true ? undefined : options.items;
    const items =
      typeof custom === 'function'
        ? custom(target)
        : (custom ?? this.defaultItems(target));
    const box = this.host.getBoundingClientRect();
    this.open(
      {
        x: x - box.left,
        y: y - box.top,
        items,
        target,
        title:
          target.type === 'bar'
            ? `${target.category} · ${target.series} · ${target.value}`
            : '',
        from: 'context',
      },
      path[0] as HTMLElement,
    );
    return true;
  }

  private readonly onContextMenu = (event: MouseEvent): void => {
    let { clientX: x, clientY: y } = event;
    const path = event.composedPath();
    // Keyboard-opened menus have no pointer: anchor to the focused element.
    if (!x && !y) {
      const box = (path[0] as Element).getBoundingClientRect();
      x = box.left + box.width / 2;
      y = box.top + box.height / 2;
    }
    if (this.context(x, y, path)) event.preventDefault();
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') return;
    const path = event.composedPath();
    this.cancelPress();
    this.press = setTimeout(
      () => this.context(event.clientX, event.clientY, path),
      500,
    );
  };

  private readonly cancelPress = (): void => clearTimeout(this.press);

  private readonly onKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') return this.close();
    const path = event.composedPath();
    if (event.key === 'F10' && event.shiftKey) {
      const node = path[0] as Element;
      const box = node.getBoundingClientRect();
      if (
        this.context(box.left + box.width / 2, box.top + box.height / 2, path)
      )
        event.preventDefault();
      return;
    }
    const shortcuts = this.options.shortcuts;
    if (!shortcuts || event.ctrlKey || event.metaKey || event.altKey) return;
    if ((path[0] as Element).matches?.('input, select, textarea')) return;
    const map = {
      ...keys,
      ...(shortcuts === true ? {} : shortcuts.map),
    };
    if (event.key === '?') {
      this.help = !this.help;
      this.host.requestUpdate();
      event.preventDefault();
      return;
    }
    const id = Object.keys(map).find((name) => map[name] === event.key);
    if (!id) return;
    event.preventDefault();
    event.stopPropagation();
    void this.run(id, 'shortcut');
  };

  private menuKey(event: KeyboardEvent): void {
    const node = event.target as HTMLElement;
    const list = [
      ...node
        .closest('[role=menu]')!
        .querySelectorAll<HTMLElement>(':scope > [role^=menuitem]'),
    ];
    const at = list.indexOf(node);
    if (event.key === 'ArrowDown') list[(at + 1) % list.length]?.focus();
    else if (event.key === 'ArrowUp')
      list[(at - 1 + list.length) % list.length]?.focus();
    else if (event.key === 'ArrowRight' && node.ariaHasPopup) node.click();
    else if (event.key === 'Escape' || event.key === 'ArrowLeft') this.close();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  private list(items: WarBarChartMenuItem[]): TemplateResult {
    return html`${items.map(
      (item) =>
        html`<button
            type="button"
            role=${item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
            tabindex="-1"
            data-item=${item.id}
            aria-checked=${item.checked ?? nothing}
            aria-haspopup=${item.children ? 'true' : nothing}
            aria-expanded=${item.children ? this.menu?.open === item.id : nothing}
            ?disabled=${item.disabled}
            @pointerenter=${() => {
              if (!item.children || !this.menu) return;
              this.menu.open = item.id;
              this.host.requestUpdate();
            }}
            @click=${() => {
              const menu = this.menu!;
              if (item.children) {
                menu.open = item.id;
                this.host.requestUpdate();
                void this.host.updateComplete.then(() =>
                  this.host.renderRoot
                    .querySelector<HTMLElement>('.submenu [role^=menuitem]')
                    ?.focus(),
                );
                return;
              }
              this.close();
              item.action?.(menu.target);
              this.host.emit('context-menu-action', {
                id: item.id,
                target: menu.target,
              });
            }}
          >
            <span aria-hidden="true"
              >${item.checked ? '✓' : (item.icon ?? '')}</span
            >
            <span>${item.label}</span>
            <kbd>${item.shortcut ?? (item.children ? '▸' : '')}</kbd>
          </button>
          ${
            item.children && this.menu?.open === item.id
              ? html`<div class="submenu" role="menu" aria-label=${item.label}>
                  ${this.list(item.children)}
                </div>`
              : nothing
          }`,
    )}`;
  }

  /** Context menu and shortcut list, drawn over the chart. */
  overlay() {
    const menu = this.menu;
    const shortcuts = this.options.shortcuts;
    return html`${
      menu
        ? html`<div
            part="context-menu"
            class="war-menu"
            role="menu"
            aria-label=${menu.title || this.word('menu')}
            style="left:${menu.x}px;top:${menu.y}px"
            @keydown=${(event: KeyboardEvent) => this.menuKey(event)}
          >
            ${menu.title ? html`<strong>${menu.title}</strong>` : nothing}
            ${this.list(menu.items)}
          </div>`
        : nothing
    }
    ${
      this.help && shortcuts
        ? html`<dl class="war-menu help" aria-label=${this.word('shortcuts')}>
            ${Object.entries({
              ...keys,
              ...(shortcuts === true ? {} : shortcuts.map),
            }).map(
              ([id, key]) =>
                html`<dt><kbd>${key}</kbd></dt>
                  <dd>${this.label({ id })}</dd>`,
            )}
          </dl>`
        : nothing
    }`;
  }

  destroy(): void {
    clearTimeout(this.press);
    document.removeEventListener('pointerdown', this.outside, true);
  }
}
