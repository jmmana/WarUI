import type * as Menu from './features/menu.js';
import { checkStuck, renderMenu, visible } from './tabs-overflow.js';
import { getTabsHost } from './tabs-host.js';
import { button, buttons, vertical, keys, onShortcut, handleKeyDown, onFocusOut, onClick, openMenu, press } from './tabs-keyboard.js';
import { type Tab } from './tabs-types.js';
import { willUpdate, updated, setReflection, paint } from './tabs-lifecycle.js';
import { detachedPanels, panelNode } from './tabs-model.js';
import { show, preloadNext } from './tabs-panels.js';
import { switched } from './tabs-selection.js';
import { renderContent, renderTab } from './tabs-render-tab.js';
import { finishRename } from './tabs-editing.js';
import { renderPanel, renderAccordion, tool } from './tabs-render-panel.js';
import { render } from './tabs-render.js';
import { TabsBaseBehavior2 } from './tabs-base-behavior-2.js';

/** Behavior group 3 of the tabs. */
export class TabsBaseBehavior3 extends TabsBaseBehavior2 {
  protected checkStuck(): void { checkStuck(getTabsHost(this)); }

  protected button(value: string): HTMLElement | undefined { return button(getTabsHost(this), value); }

  protected buttons(): HTMLElement[] { return buttons(getTabsHost(this)); }

  protected get vertical(): boolean { return vertical(getTabsHost(this)); }

  /** Every key the component answers to, for help screens. */
  get keys(): { key: string; action: string }[] { return keys(getTabsHost(this)); }

  protected onShortcut(event: KeyboardEvent): void { onShortcut(getTabsHost(this), event); }

  protected readonly onKeyDown = (event: KeyboardEvent): void => handleKeyDown(getTabsHost(this), event);

  protected readonly onFocusOut = (event: FocusEvent): void => onFocusOut(getTabsHost(this), event);

  protected onClick(event: MouseEvent, tab: Tab): void { onClick(getTabsHost(this), event, tab); }

  protected openMenu(value: string): void { openMenu(getTabsHost(this), value); }

  protected press(value: string, event: PointerEvent): void { press(getTabsHost(this), value, event); }

  protected readonly release = (): void => clearTimeout(getTabsHost(this).pressTimer);

  protected override willUpdate(): void { willUpdate(getTabsHost(this)); }

  protected override updated(changed: Map<string, unknown>): void { updated(getTabsHost(this), changed); }

  protected detachedPanels(): [string, HTMLElement][] { return detachedPanels(getTabsHost(this)); }

  protected reflect(changed: Map<string, unknown>): void { setReflection(getTabsHost(this), changed); }

  protected show(value: string): void { show(getTabsHost(this), value); }

  protected preloadNext(value: string): void { preloadNext(getTabsHost(this), value); }

  protected switched(previous: string, value: string): void { switched(getTabsHost(this), previous, value); }

  protected panelNode(value: string): HTMLElement | undefined { return panelNode(getTabsHost(this), value); }

  protected renderContent(tab: Tab, selected: boolean) { return renderContent(getTabsHost(this), tab, selected); }

  protected renderTab(tab: Tab, index: number, total: number, current: string) { return renderTab(getTabsHost(this), tab, index, total, current); }

  protected finishRename(label?: string): void { finishRename(getTabsHost(this), label); }

  protected actions(value: string): [string, () => void][] { return this.feature<typeof Menu>('menu')?.getMenuActions(getTabsHost(this), value) ?? []; }

  /** Puts the actions menu under its tab, inside the host's inline edges. */
  protected placeMenu(): void { this.feature<typeof Menu>('menu')?.setMenuPosition(getTabsHost(this)); }

  protected renderMenu(hidden: Tab[]) { return renderMenu(getTabsHost(this), hidden); }

  protected visible(current: string): { tabs: Tab[]; hidden: Tab[] } { return visible(getTabsHost(this), current); }

  protected renderPanel(tab: Tab, index: number, current: string) { return renderPanel(getTabsHost(this), tab, index, current); }

  protected renderAccordion(tabs: Tab[], current: string) { return renderAccordion(getTabsHost(this), tabs, current); }

  protected tool(label: string, symbol: string, run: () => void) { return tool(getTabsHost(this), label, symbol, run); }

  override render() { return render(getTabsHost(this)); }

  /** Group colours and panel size are set through the CSSOM (CSP safe). */
  protected paint(colors: string[]): void { paint(getTabsHost(this), colors); }
}
