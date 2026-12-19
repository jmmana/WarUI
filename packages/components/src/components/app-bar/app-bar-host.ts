import type { WarAppBar } from './war-app-bar.js';
import type { PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarMenuBarItem } from '../menu-bar/war-menu-bar.js';
import type { WarAppBarEntry, WarAppBarState } from './app-bar-types.js';

/** Private and protected members of WarAppBar used by the split modules. */
export interface AppBarInternals {
  isScrolled: boolean;
  isAway: boolean;
  progress: number;
  isNarrow: boolean;
  isDrawer: boolean;
  isSearching: boolean;
  cursor: number;
  isDismissed: boolean;
  active: string;
  localize: LocalizeController;
  scrollCleanup: (() => void) | undefined;
  lastY: number;
  frame: number;
  searchTimer: number | undefined;
  previousPadding: string | undefined;
  stateSnapshot: Readonly<WarAppBarState> | undefined;
  stateListeners: Set<() => void>;
  imperativeFocus: HTMLElement | undefined;
  renders: number;
  scrollUpdates: number;
  explicit: Set<string>;
  isConstructed: boolean;
  isApplyingProvider: boolean;
  applyProvider: () => void;
  readonly isMac: boolean;
  getText(key: string): string;
  getCount(value: number): string;
  emitValue(name: string, detail: unknown, cancelable?: boolean): boolean;
  getScroller(): HTMLElement | null;
  applyWatchScroll(): void;
  applySpy(): void;
  syncPadding(): void;
  applyPadding(): void;
  applyRememberFocus(): void;
  applyImperativeFocus(): void;
  getClean<T extends { label?: string }>(list: readonly T[] | undefined): T[];
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  applySay(message: string): void;
  getSelectionText(): string;
  getToolbarItems(): HTMLElement[];
  applyRove(from?: HTMLElement): void;
  handleKey: (event: KeyboardEvent) => void;
  applyNavigate(entry: { id: string; href?: string }, event?: Event): void;
  handleSearch(value: string): void;
  getOptions(): string[];
  applySubmit(value: string, event?: Event): void;
  renderSearch(): unknown;
  renderNav(): unknown;
  getDrawerList(items: readonly WarMenuBarItem[]): unknown;
  getDropdown(label: string, trigger: unknown, entries: readonly WarAppBarEntry[], choose: (id: string) => void, options?: { searchable?: boolean; value?: string; header?: string }): unknown;
  renderEnd(): unknown;
  getHeading(): unknown;
  renderStart(): unknown;
  renderCrumbs(): unknown;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarAppBar as the split modules see it: public members plus AppBarInternals. */
export type AppBarHost = Pick<WarAppBar, keyof WarAppBar> & AppBarInternals;

/** Gives the split modules typed access to the element's private members. */
export function getAppBarHost(element: object): AppBarHost {
  return element as unknown as AppBarHost;
}
