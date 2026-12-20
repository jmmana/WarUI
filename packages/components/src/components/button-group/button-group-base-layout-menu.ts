import type { WarButtonGroup } from './war-button-group.js';
import { shouldUpdate } from './button-group-update-hooks.js';
import type { PropertyValues } from 'lit';
import { getButtonGroupHost } from './button-group-host.js';
import { willUpdate } from './button-group-will-update.js';
import { isWrapping, isStacked, getAxis, getTextDirection, isJoined, getButtons, getVisibleButtons, hasMenuContent, computeSplitItems, hasMenuTrigger, isRoving, isShortcutsEnabled, hasHeaderContent, hasTooltipContent } from './button-group-layout-state.js';
import { resolvedTheme, resolvedDensity, states, syncTheme, syncStates } from './button-group-theme-sync.js';
import type { WarButtonGroupSplitItem } from './button-group-toolbar.js';
import type {
  WarButtonGroupResolvedTheme,
  WarButtonGroupState,
} from './button-group-theming.js';
import { syncCustomStyles } from './button-group-theme-sync.js';
import { isOverflowActive, getTrailing, measure, applyRelease, applyMark } from './button-group-overflow-fit.js';
import { sync, applyFit, applyToggleCompletion } from './button-group-overflow-fit.js';
import { updated, syncLocale } from './button-group-update-hooks.js';
import { getTrigger, getPanel, getMenuItems, focusItem, toggleMenu, handleTriggerClick, handleTriggerKey, handlePanelKey, handleFocusOut, applyActivate } from './button-group-menu.js';
import type { WarButtonGroupMenu } from './button-group-types.js';
import { ButtonGroupLifecycleBase } from './button-group-base-lifecycle.js';

/** Holds the update hooks, layout getters, theme syncing, overflow measuring and menu handling of the button group. */
export class ButtonGroupLayoutMenuBase extends ButtonGroupLifecycleBase {
  protected override shouldUpdate(
    changed: PropertyValues<WarButtonGroup>,
  ): boolean {
    return shouldUpdate(getButtonGroupHost(this), changed);
  }

  protected override willUpdate(changed: PropertyValues<WarButtonGroup>): void {
    willUpdate(getButtonGroupHost(this), changed);
  }

  protected get wrapping(): boolean {
    return isWrapping(getButtonGroupHost(this));
  }

  protected get stacked(): boolean {
    return isStacked(getButtonGroupHost(this));
  }

  protected get axis(): 'x' | 'y' {
    return getAxis(getButtonGroupHost(this));
  }

  protected get textDirection(): 'ltr' | 'rtl' {
    return getTextDirection(getButtonGroupHost(this));
  }

  protected get joined(): boolean {
    return isJoined(getButtonGroupHost(this));
  }

  protected buttons(): HTMLElement[] {
    return getButtons(getButtonGroupHost(this));
  }

  protected visibleButtons(): HTMLElement[] {
    return getVisibleButtons(getButtonGroupHost(this));
  }

  protected get hasMenuContent(): boolean {
    return hasMenuContent(getButtonGroupHost(this));
  }

  protected get splitItems(): readonly WarButtonGroupSplitItem[] {
    return computeSplitItems(getButtonGroupHost(this));
  }

  protected get hasMenuTrigger(): boolean {
    return hasMenuTrigger(getButtonGroupHost(this));
  }

  protected get isRoving(): boolean {
    return isRoving(getButtonGroupHost(this));
  }

  protected get isShortcutsEnabled(): boolean {
    return isShortcutsEnabled(getButtonGroupHost(this));
  }

  protected get hasHeaderContent(): boolean {
    return hasHeaderContent(getButtonGroupHost(this));
  }

  protected get hasTooltipContent(): boolean {
    return hasTooltipContent(getButtonGroupHost(this));
  }

  /** Effective resolved theme (`light | dark | high-contrast`), following nearest region or system preference. */
  get resolvedTheme(): WarButtonGroupResolvedTheme {
    return resolvedTheme(getButtonGroupHost(this));
  }

  /** Effective resolved density (`compact | comfortable | spacious`), including inherited region/config density. */
  get resolvedDensity(): 'compact' | 'comfortable' | 'spacious' {
    return resolvedDensity(getButtonGroupHost(this));
  }

  /** Active visual/interactive state names currently reflected on the host. */
  get states(): readonly WarButtonGroupState[] {
    return states(getButtonGroupHost(this));
  }

  protected syncTheme(): void {
    syncTheme(getButtonGroupHost(this));
  }

  protected syncStates(): void {
    syncStates(getButtonGroupHost(this));
  }

  protected syncCustomStyles(): void {
    syncCustomStyles(getButtonGroupHost(this));
  }

  protected get overflowActive(): boolean {
    return isOverflowActive(getButtonGroupHost(this));
  }

  protected get trailing(): ('overflow' | 'menu' | 'clear')[] {
    return getTrailing(getButtonGroupHost(this));
  }

  protected measure(width: number): void {
    measure(getButtonGroupHost(this), width);
  }

  protected release(button: HTMLElement): void {
    applyRelease(getButtonGroupHost(this), button);
  }

  protected mark(
    element: Element,
    name: string,
    on: boolean,
    value = '',
  ): void {
    applyMark(getButtonGroupHost(this), element, name, on, value);
  }

  /** Applies shared attributes, corner positions and separators to the buttons. */
  protected sync(): void {
    sync(getButtonGroupHost(this));
  }

  /** Moves the buttons that do not fit into the overflow menu. */
  protected fit(): void {
    applyFit(getButtonGroupHost(this));
  }

  protected override updated(changed: PropertyValues<WarButtonGroup>): void {
    updated(getButtonGroupHost(this), changed);
  }

  /** Loads the catalog for the active locale and fires `war-localechange` once per effective change. */
  protected syncLocale(): void {
    syncLocale(getButtonGroupHost(this));
  }

  protected afterToggle(): void {
    applyToggleCompletion(getButtonGroupHost(this));
  }

  protected trigger(kind: WarButtonGroupMenu): HTMLElement | null {
    return getTrigger(getButtonGroupHost(this), kind);
  }

  protected panel(kind: WarButtonGroupMenu): HTMLElement | null {
    return getPanel(getButtonGroupHost(this), kind);
  }

  protected menuItems(kind: WarButtonGroupMenu): HTMLElement[] {
    return getMenuItems(getButtonGroupHost(this), kind);
  }

  protected focusItem(
    kind: WarButtonGroupMenu,
    which: 'first' | 'last' | HTMLElement,
  ): void {
    focusItem(getButtonGroupHost(this), kind, which);
  }

  protected toggleMenu(
    kind: WarButtonGroupMenu | null,
    open: boolean,
  ): boolean {
    return toggleMenu(getButtonGroupHost(this), kind, open);
  }

  protected readonly onTriggerClick = (event: Event): void =>
    handleTriggerClick(getButtonGroupHost(this), event);

  protected readonly onTriggerKey = (event: KeyboardEvent): void =>
    handleTriggerKey(getButtonGroupHost(this), event);

  protected readonly onPanelKey = (event: KeyboardEvent): void =>
    handlePanelKey(getButtonGroupHost(this), event);

  protected readonly onFocusOut = (event: FocusEvent): void =>
    handleFocusOut(getButtonGroupHost(this), event);

  protected activate(button: HTMLElement): void {
    applyActivate(getButtonGroupHost(this), button);
  }
}
