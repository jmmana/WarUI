import { nothing, type TemplateResult } from 'lit';
import { featureModule, loadFeature } from '../../base/features.js';
import { renderColumnMenuButton } from './tree-menu-button.js';
import { isColumnMenuEnabled } from './tree-menu-state.js';
import type { TreeMenu } from './tree-menu.js';
import type { WarTreeGrid } from './war-tree-grid.js';

type MenuModule = typeof import('./features/menu.js');
type Point = { x: number; y: number };

/** Stands in for the menus until their code arrives, then forwards to them. */
export class TreeMenuGate {
  /** Bumped by every close, so a menu still loading does not open later. */
  private generation = 0;

  constructor(private readonly grid: WarTreeGrid) {}

  /** The loaded menu controller, if its code has arrived. */
  private get loaded(): TreeMenu | undefined {
    return featureModule<MenuModule>(this.grid, 'menu')?.get(this.grid);
  }

  /** Loads the menu code; undefined when it failed or was closed meanwhile. */
  private async load(): Promise<TreeMenu | undefined> {
    const generation = this.generation;
    const module = await loadFeature<MenuModule>(this.grid, 'menu');
    return generation === this.generation ? module?.get(this.grid) : undefined;
  }

  get open(): TreeMenu['open'] {
    return this.loaded?.open;
  }

  get isOpen(): boolean {
    return !!this.open;
  }

  get columnMenuEnabled(): boolean {
    return isColumnMenuEnabled(this.grid);
  }

  /** Opens the context menu of a row, once its code is there. */
  async show(key: string, columnId?: string, point?: Point): Promise<boolean> {
    const menu = this.loaded ?? (await this.load());
    return menu ? menu.show(key, columnId, point) : false;
  }

  /** Opens the options menu of a column, once its code is there. */
  async showColumn(
    columnId: string,
    point?: Point,
    anchor?: HTMLElement,
  ): Promise<boolean> {
    const menu = this.loaded ?? (await this.load());
    return menu ? menu.showColumn(columnId, point, anchor) : false;
  }

  /** Closes the menu and forgets any menu still loading. */
  close(restoreFocus = true): void {
    this.generation++;
    this.loaded?.close(restoreFocus);
  }

  /** Renders the header button of the column options menu. */
  renderButton(
    columnId: string,
    label: string,
  ): TemplateResult | typeof nothing {
    return renderColumnMenuButton(this.grid, this, columnId, label);
  }

  /** Renders the open menu. */
  render(): TemplateResult | typeof nothing {
    return this.loaded?.render() ?? nothing;
  }

  /** Closes a menu whose row or column is gone. */
  sync(): void {
    this.loaded?.sync();
  }

  /** Places and focuses the open menu. */
  afterUpdate(): void {
    this.loaded?.afterUpdate();
  }

  /** Stops timers and pending openings when the grid goes away. */
  dispose(): void {
    this.generation++;
    this.loaded?.dispose();
  }

  /** Forwards a right click; the browser menu stays until the code is there. */
  onContextMenu = (event: MouseEvent): void => {
    this.loaded?.onContextMenu(event);
  };

  /** Forwards Shift+F10 and the ContextMenu key. */
  onKeydown(event: KeyboardEvent): boolean {
    return this.loaded?.onKeydown(event) ?? false;
  }

  /** Forwards Alt+ArrowDown on a header. */
  onHeaderKey(event: KeyboardEvent, columnId: string): boolean {
    return this.loaded?.onHeaderKey(event, columnId) ?? false;
  }

  /** Forwards the start of a touch long press. */
  onPointerDown(event: PointerEvent): void {
    this.loaded?.onPointerDown(event);
  }

  /** Forwards the end of a touch long press. */
  cancelPress(): void {
    this.loaded?.cancelPress();
  }
}
