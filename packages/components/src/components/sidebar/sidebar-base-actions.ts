import { expandItem, setActive, focus, indicate, onScroll, proceed, emitNavigate, activate, openParent } from './sidebar-navigation.js';
import { getSidebarHost } from './sidebar-host.js';
import { type WarSidebarItem } from './sidebar-model.js';
import { loadInto, describe, describeChanges, diff, getState, diagnostics } from './sidebar-state.js';
import { type WarSidebarSnapshot } from './sidebar-types.js';
import { floating, rail, setWidth } from './sidebar-responsive.js';
import { type PropertyValues, type TemplateResult } from 'lit';
import { willUpdate, updated } from './sidebar-lifecycle.js';
import { links, stops } from './sidebar-items.js';
import { handleKey, hover } from './sidebar-keyboard.js';
import type * as Adjust from './features/adjust.js';
import { renderButton, renderContent } from './sidebar-render-items.js';
import { SidebarLifecycleBase } from './sidebar-base-lifecycle.js';

/** Holds the expansion, history, diagnostics and navigation members of the sidebar. */
export class SidebarActionsBase extends SidebarLifecycleBase {
  /** Expands a parent, or collapses it with `false`. */
  expandItem(id: string, expanded = true): void { expandItem(getSidebarHost(this), id, expanded); }

  /** Marks an item as current and reveals it. */
  setActive(id: string): void { setActive(getSidebarHost(this), id); }

  /** Focuses the item with this id, or the current or first one. */
  override focus(options?: FocusOptions & { id?: string }): void { focus(getSidebarHost(this), options); }

  protected async loadInto(item: WarSidebarItem): Promise<void> { return loadInto(getSidebarHost(this), item); }

  /** A readable summary of the menu and its state. */
  describe(): string { return describe(getSidebarHost(this)); }

  /** What changed in the last menu update, in words. */
  describeChanges(): string { return describeChanges(getSidebarHost(this)); }

  protected diff(before: WarSidebarItem[], after: WarSidebarItem[]): string { return diff(getSidebarHost(this), before, after); }

  /** State snapshot for tests and diagnostics. */
  getState(): WarSidebarSnapshot { return getState(getSidebarHost(this)); }

  /** Local counters, warnings and recent events. Nothing is sent anywhere. */
  diagnostics(): { renders: number; rows: number; warnings: string[]; events: string[]; usage: Record<string, number>; } { return diagnostics(getSidebarHost(this)); }

  protected get floating(): boolean { return floating(getSidebarHost(this)); }

  protected get rail(): boolean { return rail(getSidebarHost(this)); }

  override willUpdate(changed: PropertyValues): void { willUpdate(getSidebarHost(this), changed); }

  override updated(changed: PropertyValues): void { updated(getSidebarHost(this), changed); }

  protected indicate(): void { indicate(getSidebarHost(this)); }

  protected onScroll(event: Event): void { onScroll(getSidebarHost(this), event); }

  protected proceed(item: WarSidebarItem): void { proceed(getSidebarHost(this), item); }

  protected emitNavigate(item: WarSidebarItem): boolean { return emitNavigate(getSidebarHost(this), item); }

  protected activate(event: MouseEvent, item: WarSidebarItem): void { activate(getSidebarHost(this), event, item); }

  protected openParent(item: WarSidebarItem): void { openParent(getSidebarHost(this), item); }

  protected links(): HTMLElement[] { return links(getSidebarHost(this)); }

  /** Focus sequence inside the panel, including slotted header and footer controls. */
  protected stops(): HTMLElement[] { return stops(getSidebarHost(this)); }

  protected move(id: string, step: number): void { this.feature<typeof Adjust>('adjust')?.applyMove(getSidebarHost(this), id, step); }

  protected drop(target: string): void { this.feature<typeof Adjust>('adjust')?.applyDrop(getSidebarHost(this), target); }

  protected handleKey(event: KeyboardEvent): void { handleKey(getSidebarHost(this), event); }

  protected hover(inside: boolean): void { hover(getSidebarHost(this), inside); }

  protected setWidth(value: number): void { setWidth(getSidebarHost(this), value); }

  /** Dragging far past the minimum collapses to the rail. */
  protected dragTo(value: number): void { this.feature<typeof Adjust>('adjust')?.applyDragWidth(getSidebarHost(this), value); }

  protected startResize(event: PointerEvent): void { this.feature<typeof Adjust>('adjust')?.handleResizeStart(getSidebarHost(this), event); }

  protected resizeKey(event: KeyboardEvent): void { this.feature<typeof Adjust>('adjust')?.handleResizeKey(getSidebarHost(this), event); }

  protected button(label: string, glyph: unknown, action: () => void, pressed?: boolean,): TemplateResult { return renderButton(getSidebarHost(this), label, glyph, action, pressed); }

  protected content(item: WarSidebarItem, current: boolean): unknown { return renderContent(getSidebarHost(this), item, current); }
}
