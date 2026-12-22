/** Lazy part of `war-bar-chart`: toolbar, context menu and tool shortcuts. */
import { type TemplateResult } from 'lit';
import { TOOL_KEYS } from './bar-chart-toolbar-words.js';
import type { Menu, Source, Words } from './bar-chart-toolbar-words.js';

import type {
  WarBarChartContextMenu,
  WarBarChartExportFormat,
  WarBarChartMenuItem,
  WarBarChartMenuTarget,
  WarBarChartToolbar,
  WarBarChartToolItem,
  WarBarChartToolState,
} from './bar-chart-toolbar-types.js';
import type {
  WarBarChartExport,
  WarBarChartViewport,
} from './bar-chart-types.js';

import {
  renderToolbar,
  renderToolButton,
  handleToolbarKey,
  handleToolClick,
} from './bar-chart-toolbar-render.js';

import {
  getDefaultMenuItems,
  openToolbarMenu,
  closeToolbarMenu,
  resolveMenuTarget,
  openContextMenu,
  handleMenuKey,
  renderMenuList,
  renderMenuOverlay,
} from './bar-chart-toolbar-menu.js';

import {
  handleToolbarItem,
  createFromToolbar,
  computeToolStates,
  isToolDisabled,
  isToolPressed,
  getToolLabel,
  getToolItems,
  getToolbarWord,
} from './bar-chart-toolbar-actions.js';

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

export class ToolbarController {
  menu?: Menu;
  press?: ReturnType<typeof setTimeout>;
  focus = 0;
  help = false;
  opener?: HTMLElement;

  constructor(readonly host: ToolbarHost) {
    host.addEventListener('contextmenu', this.onContextMenu);
    host.addEventListener('keydown', this.onKey);
    host.addEventListener('pointerdown', this.onPointerDown);
    host.addEventListener('pointerup', this.cancelPress);
    host.addEventListener('pointermove', this.cancelPress);
  }

  get options(): WarBarChartToolbar {
    return typeof this.host.toolbar === 'object' ? this.host.toolbar : {};
  }

  word(key: keyof Words): string {
    return getToolbarWord(this, key);
  }

  label(item: WarBarChartToolItem): string {
    return getToolLabel(this, item);
  }

  get fullscreen(): boolean {
    return (
      document.fullscreenElement === this.host ||
      this.host.hasAttribute('data-fullscreen')
    );
  }

  items(): (WarBarChartToolItem | 'separator')[] {
    return getToolItems(this);
  }

  disabled(item: WarBarChartToolItem): boolean {
    return isToolDisabled(this, item);
  }

  pressed(id: string): boolean | undefined {
    return isToolPressed(this, id);
  }

  state(): Record<string, { disabled: boolean; pressed?: boolean }> {
    return computeToolStates(this);
  }

  async run(
    id: string,
    source: Source = 'api',
    format?: WarBarChartExportFormat,
  ): Promise<boolean> {
    return handleToolbarItem(this, id, source, format);
  }

  get formats(): WarBarChartExportFormat[] {
    return this.options.export?.formats ?? ['png', 'svg', 'csv', 'json'];
  }

  async exportAs(
    format: WarBarChartExportFormat,
    options: NonNullable<WarBarChartToolbar['export']>,
  ): Promise<void> {
    return createFromToolbar(this, format, options);
  }

  click(item: WarBarChartToolItem, event: Event): void {
    return handleToolClick(this, item, event);
  }

  button(item: WarBarChartToolItem, index: number): TemplateResult {
    return renderToolButton(this, item, index);
  }

  rove(event: KeyboardEvent): void {
    return handleToolbarKey(this, event);
  }

  render(width: number) {
    return renderToolbar(this, width);
  }

  defaultItems(target: WarBarChartMenuTarget): WarBarChartMenuItem[] {
    return getDefaultMenuItems(this, target);
  }

  open(menu: Menu, opener?: HTMLElement): void {
    return openToolbarMenu(this, menu, opener);
  }

  readonly outside = (event: Event): void => {
    const inside = event
      .composedPath()
      .some((node) => (node as Element).classList?.contains('war-menu'));
    if (!inside) this.close(false);
  };

  close(refocus = true): void {
    return closeToolbarMenu(this, refocus);
  }

  targetOf(path: EventTarget[]): WarBarChartMenuTarget {
    return resolveMenuTarget(this, path);
  }

  context(x: number, y: number, path: EventTarget[]): boolean {
    return openContextMenu(this, x, y, path);
  }

  readonly onContextMenu = (event: MouseEvent): void => {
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

  readonly onPointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') return;
    const path = event.composedPath();
    this.cancelPress();
    this.press = setTimeout(
      () => this.context(event.clientX, event.clientY, path),
      500,
    );
  };

  readonly cancelPress = (): void => clearTimeout(this.press);

  readonly onKey = (event: KeyboardEvent): void => {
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
      ...TOOL_KEYS,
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

  menuKey(event: KeyboardEvent): void {
    return handleMenuKey(this, event);
  }

  list(items: WarBarChartMenuItem[]): TemplateResult {
    return renderMenuList(this, items);
  }

  overlay() {
    return renderMenuOverlay(this);
  }

  destroy(): void {
    clearTimeout(this.press);
    document.removeEventListener('pointerdown', this.outside, true);
  }
}
