import type { PropertyValues, TemplateResult } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';
import type { WarElement } from "../../base/war-element.js";
import type { WarBreadcrumb } from './war-breadcrumb.js';

/** Private getters of WarBreadcrumb. */
export interface BreadcrumbHostGetters {
  readonly effectiveLocale: string;
  readonly width: number;
  readonly trail: readonly WarBreadcrumbItem[];
}

/** Private methods of WarBreadcrumb. */
export interface BreadcrumbHostMethods {
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  syncDocument(): void;
  handleEntryChoice(event: MouseEvent, entry: WarBreadcrumbItem, index: number): void;
  handleMenuKeydown(event: KeyboardEvent): void;
  applyGo(item: WarBreadcrumbItem, index: number): Promise<boolean>;
  getMessage(key: string, values?: Record<string, string | number>): string;
  getMenuWindow(total: number): { start: number; end: number };
  setExpanded(expanded: boolean): void;
  willUpdate(changes: PropertyValues<WarBreadcrumb>): void;
  updated(): void;
  render(): TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** Private fields of WarBreadcrumb. */
export interface BreadcrumbHostState {
  announcement: string;
  model: readonly WarBreadcrumbItem[];
  labelCache: Map<string, string>;
  pending: Set<string>;
  resolverVersion: number;
  localize: LocalizeController;
  historyIndex: number | undefined;
  visited: readonly WarBreadcrumbItem[];
  originalTitle: string | undefined;
  groupName: string;
  menu: { key: string; entries: WarBreadcrumbItem[]; loading: boolean; error: boolean; query: string; } | undefined;
  isEditing: boolean;
  draft: string;
  suggestionList: string[];
  isCopied: boolean;
  isHelpOpen: boolean;
  dropOver: number;
  contextFor: number;
  prefetched: Set<string>;
  sectionCleanup: (() => void) | undefined;
  sectionKey: string;
  remeasures: number;
  resizeTimer: number | undefined;
  renderStarted: number;
  samples: number[];
  renderCount: number;
  itemsUpdated: number;
  lastSignature: string[];
  shift: number;
  lastHeight: number;
  idCounter: number;
  cacheStamps: Map<string, number>;
  loaded: Map<string, Promise<unknown>>;
  seen: Set<string>;
  themeSwitchTimer: number | undefined;
  appliedTokens: Set<string>;
  isDisposed: boolean;
  measured: number;
  isMenuOpen: boolean;
  lastHidden: number;
  observer: ResizeObserver | undefined;
  handlePopState: (event: PopStateEvent) => void;
  handleListKeydown: (event: KeyboardEvent) => void;
  lastAnnounced: string;
}

/** Private members of WarBreadcrumb that the split files use. */
export interface BreadcrumbInternals extends BreadcrumbHostState, BreadcrumbHostGetters, BreadcrumbHostMethods {}

/** WarBreadcrumb as the split files see it: its public members plus BreadcrumbInternals. */
export type BreadcrumbHost = Pick<WarBreadcrumb, keyof WarBreadcrumb> & BreadcrumbInternals;

/** Gives the split files typed access to the element's private members. */
export function getBreadcrumbHost(element: WarElement): BreadcrumbHost {
  return element as unknown as BreadcrumbHost;
}

/** Gives the split files the private static group registry of the element class. */
export function getBreadcrumbGroups(element: WarElement): Map<string, Set<WarBreadcrumb>> {
  return (element.constructor as unknown as { groups: Map<string, Set<WarBreadcrumb>> }).groups;
}

/** Gives the split files the element as the full WarBreadcrumb type. */
export function getBreadcrumbElement(element: WarElement): WarBreadcrumb {
  return element as unknown as WarBreadcrumb;
}
