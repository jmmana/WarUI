import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarPopoverReason, WarPopoverStats, WarPopoverAction } from './popover-types.js';
import type { VirtualElement } from '@floating-ui/dom';
import type { WarPopover } from './war-popover.js';

/** Private members of WarPopover that the split behavior classes reach through the host view. */
export interface PopoverInternals {
  readonly localize: LocalizeController;
  openTimer: number | undefined;
  closeTimer: number | undefined;
  phaseTimer: number | undefined;
  autoTimer: number | undefined;
  anchorDisabled: () => boolean;
  fire: (name: string, detail: unknown, cancelable?: boolean) => boolean;
  reason: WarPopoverReason;
  now: () => number;
  anchorElement: Element | null;
  anchorCleanup: (() => void)[];
  pinned: boolean;
  unbindAnchor: () => void;
  resolveAnchor: () => Element | null;
  has: (trigger: string) => boolean;
  listen: <T extends Event>(store: (() => void)[], target: EventTarget, type: string, handler: (event: T) => void, capture?: boolean) => void;
  focusables: () => HTMLElement[];
  later: (open: boolean, reason: WarPopoverReason) => void;
  restoring: boolean;
  selectionRect: DOMRect | undefined;
  panel: HTMLElement | null;
  reference: () => Element | VirtualElement | null;
  present: boolean;
  positionMs: number;
  placedAt: string;
  phase: "closed" | "opening" | "open" | "closing";
  effectiveDuration: () => number;
  openedAt: number;
  readonly stats: WarPopoverStats;
  openCleanup: (() => void)[];
  describeAnchor: () => void;
  readonly layer: { suspendTrap: () => void; resumeTrap: () => void; };
  readonly onKey: (event: KeyboardEvent) => void;
  readonly onOutside: (event: PointerEvent) => void;
  readonly onFocusIn: (event: FocusEvent) => void;
  loaded: boolean;
  say: (message: string) => void;
  text: (key: string, values?: Record<string, string | number> | undefined) => string;
  accessibleName: () => string;
  frame: number;
  frames: number;
  containsNode: (node: Node | null) => boolean;
  abort: AbortController | undefined;
  isTop: () => boolean;
  deepActive: () => Element | null;
  lastSummary: string;
  renders: number;
  busyContent: unknown;
  runAction: (action: WarPopoverAction) => void;
  bindAnchor: () => void;
  unsubscribeConfig: (() => void) | undefined;
  bound: boolean;
  request: (open: boolean, reason: WarPopoverReason) => void;
  dismissedBefore: () => boolean;
  mount: () => void;
  clearTimers: () => void;
  unmount: (immediate?: boolean) => void;
  teardownOpen: () => void;
  activate: () => void;
  renderTrigger: () => unknown;
  readonly uid: string;
  effectiveDensity: () => "compact" | "comfortable" | "spacious";
  startAutoClose: () => void;
  readonly drag: (event: PointerEvent) => void;
  readonly moveByKey: (event: KeyboardEvent) => void;
  renderBody: () => unknown;
  renderFooter: () => unknown;
  renderPanel: (shown: boolean, heading: string | undefined) => unknown;
}

/** The public surface of WarPopover plus its private members. */
export type PopoverHost = Pick<WarPopover, keyof WarPopover> & PopoverInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getPopoverHost(element: unknown): PopoverHost {
  return element as PopoverHost;
}
