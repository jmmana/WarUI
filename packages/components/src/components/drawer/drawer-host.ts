import type { WarDrawer } from './war-drawer.js';
import type { PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarDrawerState, WarDrawerReason, WarDrawerOutcome, WarDrawerResult, Source } from './drawer-types.js';

/** Private and protected members of WarDrawer used by the split modules. */
export interface DrawerInternals {
  contentLoad: Promise<void> | undefined;
  published: string;
  settleTimer: number;
  onBodyScroll: (event: Event) => void;
  announcement: string;
  edgeStart: { x: number; y: number; } | null;
  peeking: boolean;
  savedScroll: number;
  moved: { element: HTMLElement; style: string; } | null;
  resized: string;
  drag: { pointer: number; start: number; size: number; } | null;
  i18n: LocalizeController;
  target: boolean;
  phase: WarDrawerState;
  mounted: boolean;
  token: number;
  settleCurrent: ((part: Partial<WarDrawerOutcome>) => void) | null;
  current: Promise<WarDrawerOutcome> | null;
  pending: { next: boolean; promise: Promise<WarDrawerOutcome>; abort: () => void; } | null;
  last: WarDrawerResult;
  waiters: ((value: WarDrawerResult) => void)[];
  returnFocus: HTMLElement | null;
  pressedScrim: boolean;
  asked: { next: boolean; reason: WarDrawerReason; result: unknown; } | null;
  lastSize: number;
  footerFilled: boolean;
  applyModeMap(): void;
  restoreContent(): void;
  syncContent(): void;
  readonly snaps: string[];
  keyLoaded: string;
  readonly vertical: boolean;
  panelElement(): HTMLElement | null;
  pixels(): number;
  room(): number;
  readonly growth: number;
  snapPixels(): number[];
  onSwipeDown: (event: PointerEvent) => void;
  onSwipeMove: (event: PointerEvent) => void;
  onSwipeUp: (event: PointerEvent) => void;
  onSwipeCancel: () => void;
  onHotkey: (event: KeyboardEvent) => void;
  onNavigate: () => void;
  onHash: () => void;
  writeHash(open: boolean): void;
  backEntry: boolean;
  skipBack: boolean;
  syncBack(open: boolean): void;
  onBack: () => void;
  detected: "ltr" | "rtl" | null;
  detectedText: string;
  syncDirection(): void;
  diagnosed: Set<string>;
  diagnose(): void;
  onKeyboard: () => void;
  syncTestIds(): void;
  warnConfiguration(): void;
  onMessages: () => void;
  syncOffsets(): void;
  onViewport: () => void;
  onPeek: (event: Event) => void;
  requestedSize(): string;
  content: Node[];
  mountContent(reason: WarDrawerReason): void;
  destroyContent(reason: WarDrawerReason): void;
  willUpdate(changed: PropertyValues): void;
  measureScrollEnd: () => void;
  firstUpdated(): void;
  updated(changed: PropertyValues): void;
  sizeObserver: ResizeObserver | null;
  reportSize(): void;
  syncDialog(): void;
  setPhase(current: WarDrawerState): void;
  request(next: boolean, reason: WarDrawerReason, source: Source, result?: unknown): Promise<WarDrawerOutcome>;
  commit(next: boolean, reason: WarDrawerReason, source: Source, result: unknown): Promise<WarDrawerOutcome>;
  transition(next: boolean, reason: WarDrawerReason, result: unknown, token: number): Promise<void>;
  onKeydown: (event: KeyboardEvent) => void;
  onCancel: (event: Event) => void;
  onScrimClick: (event: MouseEvent) => void;
  onFooterSlot: (event: Event) => void;
  panelStyle(): string;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarDrawer as the split modules see it: public members plus DrawerInternals. */
export type DrawerHost = Pick<WarDrawer, keyof WarDrawer> & DrawerInternals;

/** Gives the split modules typed access to the element's private members. */
export function getDrawerHost(element: object): DrawerHost {
  return element as unknown as DrawerHost;
}
