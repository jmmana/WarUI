import type { PropertyValues } from 'lit';
import { LiveRegionController } from '../../controllers/live-region.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { FabActions } from './fab-actions-controller.js';
import type { PhysicalDirection, WarFabActionItem } from './fab-dial.js';
import type { WarFabMessages } from './fab-messages.js';
import type { FabPlacement } from './fab-placement-controller.js';
import type { Snapshot, WarFabContext } from './fab-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarFab } from './war-fab.js';

/** Private getters of WarFab. */
export interface FabHostGetters {
  readonly shownLabel: string;
  readonly currentContext: WarFabContext | undefined;
  readonly accessibleName: string;
  readonly hasActions: boolean;
  readonly triggers: ReadonlySet<"click" | "hover" | "focus">;
  readonly baseElement: HTMLElement | null;
  readonly physicalDirection: PhysicalDirection;
  readonly blocked: boolean;
  readonly tooltipText: string;
  readonly description: string;
}

/** Private methods of WarFab. */
export interface FabHostMethods {
  resolveText(key: keyof WarFabMessages, values?: Record<string, string | number>): string;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  shouldUpdate(): boolean;
  willUpdate(changed: PropertyValues<WarFab>): void;
  updated(changed: PropertyValues<WarFab>): void;
  applyItemActivation(item: WarFabActionItem, level: number, keyboard: boolean): void;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** Private fields of WarFab. */
export interface FabHostState {
  announcement: string;
  slotted: ReadonlySet<string>;
  isTooltipOpen: boolean;
  path: readonly string[];
  autoDirection: "up" | "down";
  localize: LocalizeController;
  placement: FabPlacement | undefined;
  work: FabActions;
  live: LiveRegionController | undefined;
  unwatchTheme: (() => void) | undefined;
  internals: ElementInternals | undefined;
  isHovered: boolean;
  isFocusedWithin: boolean;
  longTimer: unknown;
  seen: Snapshot | undefined;
  summary: string;
  spokenLocale: string | undefined;
  loaded: readonly object[] | undefined;
  loading_: "idle" | "pending" | "failed";
  loadRun: number;
  isOpened: boolean;
  isHeld: boolean;
  isNarrow: boolean;
  resizer: ResizeObserver | undefined;
  renders: number;
  renderMs: number;
  renderStart: number;
  events: { type: string; detail: unknown; }[];
  announceTimer: number | undefined;
  uid: string;
  showTimer: number | undefined;
  pressTimer: number | undefined;
  hideTimer: number | undefined;
  isSwallowClick: boolean;
  items: WarFabActionItem[];
  isHintOpen: boolean;
  isKeyIntent: boolean;
  isSuppressFocusOpen: boolean;
  pendingFocus: (() => HTMLElement | undefined) | undefined;
  typeahead: string;
  typeaheadTimer: number | undefined;
  handleOutsidePointer: (event: Event) => void;
  handleHostEnter: (event: PointerEvent) => void;
  handleHostLeave: (event: PointerEvent) => void;
  handleHostFocusIn: () => void;
  handleHostFocusOut: (event: FocusEvent) => void;
  closeTooltip: () => void;
  handleDrop: (event: PointerEvent) => void;
  handlePointerEnter: (event: PointerEvent) => void;
  handlePointerDown: (event: PointerEvent) => void;
  handlePointerEnd: (event: PointerEvent) => void;
  handleKeydown: (event: KeyboardEvent) => void;
  handleClick: (event: MouseEvent) => void;
  handleActionClick: (item: WarFabActionItem, level: number, event: MouseEvent) => void;
  handleHostKeydown: (event: KeyboardEvent) => void;
  handleSlotChange: (event: Event) => void;
}

/** Private members of WarFab that the split files use. */
export interface FabInternals extends FabHostState, FabHostGetters, FabHostMethods {}

/** WarFab as the split files see it: its public members plus FabInternals. */
export type FabHost = Pick<WarFab, keyof WarFab> & FabInternals;

/** Gives the split files typed access to the element's private members. */
export function getFabHost(element: WarElement): FabHost {
  return element as unknown as FabHost;
}

/** Gives the split files the element as the full WarFab type. */
export function getFabElement(element: WarElement): WarFab {
  return element as unknown as WarFab;
}
